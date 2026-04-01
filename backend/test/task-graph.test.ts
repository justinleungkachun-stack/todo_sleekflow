import { describe, expect, it } from "vitest";
import { TaskStatus } from "../src/generated/prisma/client.js";
import {
  buildDependencyMaps,
  hasCycle,
  isTaskBlocked,
  transitiveDependents,
  transitivePrerequisites,
  wouldCreateCycleAfterReplaceEdges,
  wouldCreateCycleWithNewTask,
} from "../src/modules/task/task-graph.js";

describe("buildDependencyMaps", () => {
  it("maps B depends on A as outgoing[B]={A} and childrenOf[A]={B}", () => {
    const ids = new Set(["a", "b"]);
    const { outgoing, childrenOf } = buildDependencyMaps(
      [{ taskId: "b", dependsOnTaskId: "a" }],
      ids,
    );
    expect([...(outgoing.get("b") ?? [])]).toEqual(["a"]);
    expect([...(childrenOf.get("a") ?? [])]).toEqual(["b"]);
    expect([...(outgoing.get("a") ?? [])]).toEqual([]);
  });

  it("ignores edges for tasks outside active set", () => {
    const ids = new Set(["a"]);
    const { outgoing } = buildDependencyMaps([{ taskId: "b", dependsOnTaskId: "a" }], ids);
    expect([...(outgoing.get("a") ?? [])]).toEqual([]);
  });
});

describe("hasCycle", () => {
  it("detects A ↔ B", () => {
    const outgoing = new Map<string, Set<string>>([
      ["a", new Set(["b"])],
      ["b", new Set(["a"])],
    ]);
    expect(hasCycle(["a", "b"], outgoing)).toBe(true);
  });

  it("returns false for a simple chain A ← B ← C", () => {
    const outgoing = new Map<string, Set<string>>([
      ["a", new Set()],
      ["b", new Set(["a"])],
      ["c", new Set(["b"])],
    ]);
    expect(hasCycle(["a", "b", "c"], outgoing)).toBe(false);
  });
});

describe("transitivePrerequisites / transitiveDependents", () => {
  it("walks multi-hop prerequisites (C → B → A)", () => {
    const ids = new Set(["a", "b", "c"]);
    const { outgoing, childrenOf } = buildDependencyMaps(
      [
        { taskId: "b", dependsOnTaskId: "a" },
        { taskId: "c", dependsOnTaskId: "b" },
      ],
      ids,
    );
    expect(transitivePrerequisites("c", outgoing)).toEqual(new Set(["b", "a"]));
    expect(transitiveDependents("a", childrenOf)).toEqual(new Set(["b", "c"]));
  });
});

describe("wouldCreateCycleWithNewTask", () => {
  it("returns false for a new leaf depending on one parent", () => {
    const ids = new Set(["a", "b"]);
    const { outgoing } = buildDependencyMaps([{ taskId: "b", dependsOnTaskId: "a" }], ids);
    const active = new Set([...ids, "new"]);
    expect(wouldCreateCycleWithNewTask(outgoing, "new", ["a"], active)).toBe(false);
  });

  it("returns true when new task lists itself as a prerequisite (self-loop)", () => {
    const { outgoing } = buildDependencyMaps([], new Set());
    const active = new Set(["new"]);
    expect(wouldCreateCycleWithNewTask(outgoing, "new", ["new"], active)).toBe(true);
  });
});

describe("wouldCreateCycleAfterReplaceEdges", () => {
  it("blocks A depending on B when B already depends on A", () => {
    const ids = new Set(["a", "b"]);
    const { outgoing } = buildDependencyMaps([{ taskId: "b", dependsOnTaskId: "a" }], ids);
    expect(wouldCreateCycleAfterReplaceEdges(outgoing, "a", ["b"], ids)).toBe(true);
  });

  it("allows replacing prerequisites with a valid DAG", () => {
    const ids = new Set(["a", "b", "c"]);
    const { outgoing } = buildDependencyMaps(
      [
        { taskId: "b", dependsOnTaskId: "a" },
        { taskId: "c", dependsOnTaskId: "b" },
      ],
      ids,
    );
    expect(wouldCreateCycleAfterReplaceEdges(outgoing, "c", ["a"], ids)).toBe(false);
  });
});

describe("isTaskBlocked", () => {
  it("is true when any transitive parent is not Completed", () => {
    const ids = new Set(["a", "b"]);
    const { outgoing } = buildDependencyMaps([{ taskId: "b", dependsOnTaskId: "a" }], ids);
    const statusById = new Map<string, TaskStatus>([
      ["a", TaskStatus.IN_PROGRESS],
      ["b", TaskStatus.NOT_STARTED],
    ]);
    expect(isTaskBlocked("b", outgoing, statusById)).toBe(true);
  });

  it("is false when all transitive parents are Completed", () => {
    const ids = new Set(["a", "b"]);
    const { outgoing } = buildDependencyMaps([{ taskId: "b", dependsOnTaskId: "a" }], ids);
    const statusById = new Map<string, TaskStatus>([
      ["a", TaskStatus.COMPLETED],
      ["b", TaskStatus.NOT_STARTED],
    ]);
    expect(isTaskBlocked("b", outgoing, statusById)).toBe(false);
  });
});
