import { TaskStatus } from "../../generated/prisma/client.js";
import { transitiveDependents, transitivePrerequisites } from "./task-graph.js";

export type StatusCheckResult =
  | { ok: true }
  | { ok: false; code: string; message: string };

export type NextStatusDenials = Partial<Record<TaskStatus, { code: string; message: string }>>;

const ALL_STATUSES: TaskStatus[] = [
  TaskStatus.NOT_STARTED,
  TaskStatus.IN_PROGRESS,
  TaskStatus.COMPLETED,
  TaskStatus.ARCHIVED,
];

export function evaluateStatusChange(params: {
  taskId: string;
  from: TaskStatus;
  to: TaskStatus;
  statusById: Map<string, TaskStatus>;
  outgoing: Map<string, Set<string>>;
  childrenOf: Map<string, Set<string>>;
}): StatusCheckResult {
  const { taskId, from, to, statusById, outgoing, childrenOf } = params;
  if (from === to) return { ok: true };

  if (to === TaskStatus.COMPLETED) {
    for (const p of transitivePrerequisites(taskId, outgoing)) {
      if (statusById.get(p) !== TaskStatus.COMPLETED) {
        return {
          ok: false,
          code: "PARENT_NOT_COMPLETED",
          message: "All prerequisite tasks must be Completed before this task can be Completed",
        };
      }
    }
    return { ok: true };
  }

  if (to === TaskStatus.ARCHIVED) {
    for (const d of transitiveDependents(taskId, childrenOf)) {
      if (statusById.get(d) !== TaskStatus.ARCHIVED) {
        return {
          ok: false,
          code: "DEPENDENT_NOT_ARCHIVED",
          message: "All dependent tasks must be Archived before this task can be Archived",
        };
      }
    }
    return { ok: true };
  }

  if (from === TaskStatus.COMPLETED && (to === TaskStatus.NOT_STARTED || to === TaskStatus.IN_PROGRESS)) {
    for (const d of transitiveDependents(taskId, childrenOf)) {
      if (statusById.get(d) === TaskStatus.COMPLETED) {
        return {
          ok: false,
          code: "DEPENDENT_STILL_COMPLETED",
          message: "Cannot reopen this task while a dependent task is still Completed",
        };
      }
    }
    return { ok: true };
  }

  return { ok: true };
}

/** Same rules as PATCH; used for `allowed_next_statuses` on GET list/detail. */
export function computeAllowedNextStatuses(params: {
  taskId: string;
  currentStatus: TaskStatus;
  statusById: Map<string, TaskStatus>;
  outgoing: Map<string, Set<string>>;
  childrenOf: Map<string, Set<string>>;
}): {
  allowed_next_statuses: TaskStatus[];
  next_status_denials: NextStatusDenials;
} {
  const allowed: TaskStatus[] = [];
  const next_status_denials: NextStatusDenials = {};
  for (const target of ALL_STATUSES) {
    const r = evaluateStatusChange({
      taskId: params.taskId,
      from: params.currentStatus,
      to: target,
      statusById: params.statusById,
      outgoing: params.outgoing,
      childrenOf: params.childrenOf,
    });
    if (r.ok) allowed.push(target);
    else next_status_denials[target] = { code: r.code, message: r.message };
  }
  return { allowed_next_statuses: allowed, next_status_denials };
}
