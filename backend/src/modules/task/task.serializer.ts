import { type Task, type TaskDependency, TaskStatus } from "../../generated/prisma/client.js";
import { computeAllowedNextStatuses } from "./task-status.js";

export type TaskGraphSlice = {
  outgoing: Map<string, Set<string>>;
  childrenOf: Map<string, Set<string>>;
  statusById: Map<string, TaskStatus>;
};

type TaskWithDeps = Task & {
  dependencies: Pick<TaskDependency, "dependsOnTaskId">[];
  dependents: Pick<TaskDependency, "taskId">[];
};

export function taskToDto(t: TaskWithDeps, graph: TaskGraphSlice) {
  const { allowed_next_statuses, next_status_denials } = computeAllowedNextStatuses({
    taskId: t.id,
    currentStatus: t.status,
    statusById: graph.statusById,
    outgoing: graph.outgoing,
    childrenOf: graph.childrenOf,
  });
  return {
    id: t.id,
    user_id: t.userId,
    name: t.name,
    description: t.description,
    due_date: t.dueDate?.toISOString() ?? null,
    status: t.status,
    priority: t.priority,
    is_recurring: t.isRecurring,
    recurrence_unit: t.recurrenceUnit,
    recurrence_step: t.recurrenceStep,
    deleted_at: t.deletedAt?.toISOString() ?? null,
    created_at: t.createdAt.toISOString(),
    updated_at: t.updatedAt.toISOString(),
    depends_on_task_ids: t.dependencies.map((d) => d.dependsOnTaskId),
    dependent_task_ids: t.dependents.map((d) => d.taskId),
    allowed_next_statuses,
    next_status_denials,
  };
}
