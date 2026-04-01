import { describe, expect, it } from "vitest";
import { TaskStatus } from "../src/generated/prisma/client.js";
import { buildDependencyMaps } from "../src/modules/task/task-graph.js";
import { computeAllowedNextStatuses, evaluateStatusChange } from "../src/modules/task/task-status.js";

function mapsForCase1() {
  const ids = new Set(["a", "b"]);
  return buildDependencyMaps([{ taskId: "b", dependsOnTaskId: "a" }], ids);
}

function mapsForCase2() {
  const ids = new Set(["a", "b", "c"]);
  return buildDependencyMaps(
    [
      { taskId: "b", dependsOnTaskId: "a" },
      { taskId: "c", dependsOnTaskId: "b" },
    ],
    ids,
  );
}

describe("evaluateStatusChange", () => {
  it("allows no-op transition", () => {
    const { outgoing, childrenOf } = mapsForCase1();
    const statusById = new Map<string, TaskStatus>([
      ["a", TaskStatus.NOT_STARTED],
      ["b", TaskStatus.NOT_STARTED],
    ]);
    expect(
      evaluateStatusChange({
        taskId: "b",
        from: TaskStatus.NOT_STARTED,
        to: TaskStatus.NOT_STARTED,
        statusById,
        outgoing,
        childrenOf,
      }).ok,
    ).toBe(true);
  });

  it("Case 1: blocks B → Completed until A is Completed", () => {
    const { outgoing, childrenOf } = mapsForCase1();
    const statusById = new Map<string, TaskStatus>([
      ["a", TaskStatus.IN_PROGRESS],
      ["b", TaskStatus.IN_PROGRESS],
    ]);
    const r = evaluateStatusChange({
      taskId: "b",
      from: TaskStatus.IN_PROGRESS,
      to: TaskStatus.COMPLETED,
      statusById,
      outgoing,
      childrenOf,
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("PARENT_NOT_COMPLETED");
  });

  it("Case 1: allows B → Completed when A is Completed", () => {
    const { outgoing, childrenOf } = mapsForCase1();
    const statusById = new Map<string, TaskStatus>([
      ["a", TaskStatus.COMPLETED],
      ["b", TaskStatus.IN_PROGRESS],
    ]);
    expect(
      evaluateStatusChange({
        taskId: "b",
        from: TaskStatus.IN_PROGRESS,
        to: TaskStatus.COMPLETED,
        statusById,
        outgoing,
        childrenOf,
      }).ok,
    ).toBe(true);
  });

  it("Case 1: blocks A → Archived until B is Archived", () => {
    const { outgoing, childrenOf } = mapsForCase1();
    const statusById = new Map<string, TaskStatus>([
      ["a", TaskStatus.COMPLETED],
      ["b", TaskStatus.COMPLETED],
    ]);
    const r = evaluateStatusChange({
      taskId: "a",
      from: TaskStatus.COMPLETED,
      to: TaskStatus.ARCHIVED,
      statusById,
      outgoing,
      childrenOf,
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("DEPENDENT_NOT_ARCHIVED");
  });

  it("Case 1: blocks Completed A → In Progress while B is Completed", () => {
    const { outgoing, childrenOf } = mapsForCase1();
    const statusById = new Map<string, TaskStatus>([
      ["a", TaskStatus.COMPLETED],
      ["b", TaskStatus.COMPLETED],
    ]);
    const r = evaluateStatusChange({
      taskId: "a",
      from: TaskStatus.COMPLETED,
      to: TaskStatus.IN_PROGRESS,
      statusById,
      outgoing,
      childrenOf,
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("DEPENDENT_STILL_COMPLETED");
  });

  it("Case 2: C → Completed requires A and B completed", () => {
    const { outgoing, childrenOf } = mapsForCase2();
    const statusById = new Map<string, TaskStatus>([
      ["a", TaskStatus.COMPLETED],
      ["b", TaskStatus.IN_PROGRESS],
      ["c", TaskStatus.IN_PROGRESS],
    ]);
    expect(
      evaluateStatusChange({
        taskId: "c",
        from: TaskStatus.IN_PROGRESS,
        to: TaskStatus.COMPLETED,
        statusById,
        outgoing,
        childrenOf,
      }).ok,
    ).toBe(false);
    statusById.set("b", TaskStatus.COMPLETED);
    expect(
      evaluateStatusChange({
        taskId: "c",
        from: TaskStatus.IN_PROGRESS,
        to: TaskStatus.COMPLETED,
        statusById,
        outgoing,
        childrenOf,
      }).ok,
    ).toBe(true);
  });
});

describe("computeAllowedNextStatuses", () => {
  it("excludes Completed when parents are not done", () => {
    const { outgoing, childrenOf } = mapsForCase1();
    const statusById = new Map<string, TaskStatus>([
      ["a", TaskStatus.NOT_STARTED],
      ["b", TaskStatus.NOT_STARTED],
    ]);
    const { allowed_next_statuses, next_status_denials } = computeAllowedNextStatuses({
      taskId: "b",
      currentStatus: TaskStatus.NOT_STARTED,
      statusById,
      outgoing,
      childrenOf,
    });
    expect(allowed_next_statuses).not.toContain(TaskStatus.COMPLETED);
    expect(next_status_denials[TaskStatus.COMPLETED]?.code).toBe("PARENT_NOT_COMPLETED");
  });

  it("includes Completed when all prerequisites are Completed", () => {
    const { outgoing, childrenOf } = mapsForCase1();
    const statusById = new Map<string, TaskStatus>([
      ["a", TaskStatus.COMPLETED],
      ["b", TaskStatus.IN_PROGRESS],
    ]);
    const { allowed_next_statuses } = computeAllowedNextStatuses({
      taskId: "b",
      currentStatus: TaskStatus.IN_PROGRESS,
      statusById,
      outgoing,
      childrenOf,
    });
    expect(allowed_next_statuses).toContain(TaskStatus.COMPLETED);
  });
});
