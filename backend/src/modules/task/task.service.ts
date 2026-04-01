import { randomUUID } from "node:crypto";
import { TaskPriority, TaskStatus, type Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";
import { HttpError } from "../../lib/http-error.js";
import {
  isTaskBlocked,
  wouldCreateCycleAfterReplaceEdges,
  wouldCreateCycleWithNewTask,
} from "./task-graph.js";
import { graphSlice, loadActiveGraph } from "./task-graph-loader.js";
import { orderByArrayFromQuery } from "./task-orderby.js";
import { taskInclude } from "./task-includes.js";
import { evaluateStatusChange } from "./task-status.js";
import { nextDueDate } from "./task-recurrence.js";
import { taskToDto } from "./task.serializer.js";
import type { createTaskBodySchema, listTasksQuerySchema, patchTaskBodySchema } from "./task.schemas.js";
import type { z } from "zod";

type CreateBody = z.infer<typeof createTaskBodySchema>;
type PatchBody = z.infer<typeof patchTaskBodySchema>;
type ListQuery = z.infer<typeof listTasksQuerySchema>;
type BulkStatusRow = { task_id: string; success: boolean; error?: string; message?: string };

function assertRecurring(
  isRecurring: boolean,
  unit: CreateBody["recurrence_unit"],
  step: CreateBody["recurrence_step"],
) {
  if (!isRecurring) return;
  if (unit == null || step == null || step < 1) {
    throw new HttpError(400, "INVALID_RECURRENCE", "recurrence_unit and recurrence_step (>= 1) required when is_recurring is true");
  }
}

export async function listTasks(userId: string, query: ListQuery) {
  const where: Prisma.TaskWhereInput = { userId };
  if (!query.include_deleted) where.deletedAt = null;
  if (query.status) where.status = query.status;
  if (query.priority) where.priority = query.priority;
  if (query.due_from || query.due_to) {
    where.dueDate = {};
    if (query.due_from) where.dueDate.gte = new Date(query.due_from);
    if (query.due_to) where.dueDate.lte = new Date(query.due_to);
  }

  const orderBy = orderByArrayFromQuery(query);
  const graph = await loadActiveGraph(userId);

  const candidates = await prisma.task.findMany({
    where,
    orderBy,
    select: { id: true },
  });

  let orderedIds = candidates.map((c) => c.id);
  if (query.blocked) {
    orderedIds = orderedIds.filter((id) => isTaskBlocked(id, graph.outgoing, graph.statusById));
  }

  const total = orderedIds.length;
  const pageIds = orderedIds.slice(query.offset, query.offset + query.limit);

  const rows =
    pageIds.length === 0
      ? []
      : await prisma.task.findMany({
          where: { id: { in: pageIds } },
          include: taskInclude,
        });

  const orderIndex = Object.fromEntries(pageIds.map((id, i) => [id, i]));
  rows.sort((a, b) => orderIndex[a.id] - orderIndex[b.id]);

  const g = graphSlice(graph);
  return {
    data: rows.map((row) => taskToDto(row, g)),
    meta: { total, limit: query.limit, offset: query.offset },
  };
}

export async function getTask(userId: string, taskId: string) {
  const task = await prisma.task.findFirst({
    where: { id: taskId, userId, deletedAt: null },
    include: taskInclude,
  });
  if (!task) throw new HttpError(404, "NOT_FOUND", "Task not found");
  const graph = await loadActiveGraph(userId);
  return taskToDto(task, graphSlice(graph));
}

export async function createTask(userId: string, body: CreateBody) {
  const prereqs = body.depends_on_task_ids ?? [];
  const { ids, outgoing, childrenOf, statusById: baseStatus } = await loadActiveGraph(userId);

  for (const p of prereqs) {
    if (!ids.has(p)) {
      throw new HttpError(400, "INVALID_DEPENDENCY", "depends_on_task_ids must reference your existing active tasks");
    }
  }

  const isRecurring = body.is_recurring ?? false;
  assertRecurring(isRecurring, body.recurrence_unit ?? null, body.recurrence_step ?? null);

  const newId = randomUUID();
  const activeWithNew = new Set(ids);
  activeWithNew.add(newId);
  if (wouldCreateCycleWithNewTask(outgoing, newId, prereqs, activeWithNew)) {
    throw new HttpError(400, "CYCLE", "This dependency graph would contain a cycle");
  }

  const status = body.status ?? TaskStatus.NOT_STARTED;
  const statusById = new Map(baseStatus);
  statusById.set(newId, status);
  const outgoingWithNew = new Map(outgoing);
  outgoingWithNew.set(newId, new Set(prereqs));

  const check = evaluateStatusChange({
    taskId: newId,
    from: TaskStatus.NOT_STARTED,
    to: status,
    statusById,
    outgoing: outgoingWithNew,
    childrenOf,
  });
  if (!check.ok) throw new HttpError(400, check.code, check.message);

  const task = await prisma.task.create({
    data: {
      id: newId,
      userId,
      name: body.name,
      description: body.description ?? null,
      dueDate: body.due_date ? new Date(body.due_date) : null,
      status,
      priority: body.priority ?? TaskPriority.MEDIUM,
      isRecurring,
      recurrenceUnit: isRecurring ? body.recurrence_unit! : null,
      recurrenceStep: isRecurring ? body.recurrence_step! : null,
      dependencies: {
        create: prereqs.map((dependsOnTaskId) => ({ dependsOnTaskId })),
      },
    },
    include: taskInclude,
  });

  const graphAfter = await loadActiveGraph(userId);
  return taskToDto(task, graphSlice(graphAfter));
}

export async function updateTask(userId: string, taskId: string, body: PatchBody) {
  const existing = await prisma.task.findFirst({
    where: { id: taskId, userId, deletedAt: null },
    include: taskInclude,
  });
  if (!existing) throw new HttpError(404, "NOT_FOUND", "Task not found");

  const { ids, outgoing, childrenOf, statusById: baseStatus } = await loadActiveGraph(userId);
  if (!ids.has(taskId)) throw new HttpError(404, "NOT_FOUND", "Task not found");

  let nextOutgoing = outgoing;
  if (body.depends_on_task_ids) {
    for (const p of body.depends_on_task_ids) {
      if (!ids.has(p) || p === taskId) {
        throw new HttpError(400, "INVALID_DEPENDENCY", "Invalid depends_on_task_ids");
      }
    }
    if (wouldCreateCycleAfterReplaceEdges(outgoing, taskId, body.depends_on_task_ids, ids)) {
      throw new HttpError(400, "CYCLE", "This dependency graph would contain a cycle");
    }
    nextOutgoing = new Map(outgoing);
    nextOutgoing.set(taskId, new Set(body.depends_on_task_ids));
  }

  const mergedRecurring = body.is_recurring ?? existing.isRecurring;
  const mergedUnit = body.recurrence_unit !== undefined ? body.recurrence_unit : existing.recurrenceUnit;
  const mergedStep = body.recurrence_step !== undefined ? body.recurrence_step : existing.recurrenceStep;
  assertRecurring(mergedRecurring, mergedUnit, mergedStep);

  const nextStatus = body.status ?? existing.status;
  const statusById = new Map(baseStatus);
  const transition = evaluateStatusChange({
    taskId,
    from: existing.status,
    to: nextStatus,
    statusById,
    outgoing: nextOutgoing,
    childrenOf,
  });
  if (!transition.ok) throw new HttpError(400, transition.code, transition.message);

  const data: Prisma.TaskUpdateInput = {};
  if (body.name !== undefined) data.name = body.name;
  if (body.description !== undefined) data.description = body.description;
  if (body.due_date !== undefined) data.dueDate = body.due_date ? new Date(body.due_date) : null;
  if (body.status !== undefined) data.status = body.status;
  if (body.priority !== undefined) data.priority = body.priority;
  if (body.is_recurring !== undefined) data.isRecurring = body.is_recurring;
  if (body.is_recurring === false) {
    data.recurrenceUnit = null;
    data.recurrenceStep = null;
  } else {
    if (body.recurrence_unit !== undefined) data.recurrenceUnit = body.recurrence_unit;
    if (body.recurrence_step !== undefined) data.recurrenceStep = body.recurrence_step;
  }

  const spawnNextInstance =
    body.status === TaskStatus.COMPLETED &&
    existing.isRecurring &&
    existing.recurrenceUnit != null &&
    existing.recurrenceStep != null;

  await prisma.$transaction(async (tx) => {
    if (body.depends_on_task_ids) {
      await tx.taskDependency.deleteMany({ where: { taskId } });
      if (body.depends_on_task_ids.length) {
        await tx.taskDependency.createMany({
          data: body.depends_on_task_ids.map((dependsOnTaskId) => ({ taskId, dependsOnTaskId })),
        });
      }
    }
    await tx.task.update({ where: { id: taskId }, data });

    if (spawnNextInstance) {
      const baseDue = existing.dueDate ?? new Date();
      const newDue = nextDueDate(baseDue, existing.recurrenceUnit!, existing.recurrenceStep!);
      await tx.task.create({
        data: {
          userId,
          name: existing.name,
          description: existing.description,
          dueDate: newDue,
          status: TaskStatus.NOT_STARTED,
          priority: existing.priority,
          isRecurring: true,
          recurrenceUnit: existing.recurrenceUnit,
          recurrenceStep: existing.recurrenceStep,
        },
      });
    }
  });

  const updated = await prisma.task.findFirstOrThrow({
    where: { id: taskId },
    include: taskInclude,
  });
  const graphAfter = await loadActiveGraph(userId);
  return taskToDto(updated, graphSlice(graphAfter));
}

export async function softDeleteTask(userId: string, taskId: string) {
  const r = await prisma.task.updateMany({
    where: { id: taskId, userId, deletedAt: null },
    data: { deletedAt: new Date() },
  });
  if (r.count === 0) throw new HttpError(404, "NOT_FOUND", "Task not found");
}

export async function bulkSetStatus(userId: string, targetStatus: TaskStatus, taskIds: string[]) {
  const results: BulkStatusRow[] = [];
  for (const id of taskIds) {
    try {
      await updateTask(userId, id, { status: targetStatus });
      results.push({ task_id: id, success: true });
    } catch (e) {
      if (e instanceof HttpError) {
        results.push({ task_id: id, success: false, error: e.code, message: e.message });
      } else {
        results.push({ task_id: id, success: false, error: "UNKNOWN", message: "Unexpected error" });
      }
    }
  }
  return { results };
}
