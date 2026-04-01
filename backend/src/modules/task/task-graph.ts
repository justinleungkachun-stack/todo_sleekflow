import { TaskStatus } from "../../generated/prisma/client.js";

/** Edge: taskId depends on prerequisite dependsOnTaskId → outgoing[dependent].add(prerequisite) */

export function buildDependencyMaps(
  deps: { taskId: string; dependsOnTaskId: string }[],
  activeTaskIds: Set<string>,
): {
  outgoing: Map<string, Set<string>>;
  childrenOf: Map<string, Set<string>>;
} {
  const outgoing = new Map<string, Set<string>>();
  const childrenOf = new Map<string, Set<string>>();
  for (const id of activeTaskIds) {
    outgoing.set(id, new Set());
    childrenOf.set(id, new Set());
  }
  for (const d of deps) {
    if (!activeTaskIds.has(d.taskId) || !activeTaskIds.has(d.dependsOnTaskId)) continue;
    outgoing.get(d.taskId)!.add(d.dependsOnTaskId);
    childrenOf.get(d.dependsOnTaskId)!.add(d.taskId);
  }
  return { outgoing, childrenOf };
}

export function hasCycle(nodes: Iterable<string>, outgoing: Map<string, Set<string>>): boolean {
  const visited = new Set<string>();
  const stack = new Set<string>();

  function dfs(u: string): boolean {
    if (stack.has(u)) return true;
    if (visited.has(u)) return false;
    visited.add(u);
    stack.add(u);
    for (const v of outgoing.get(u) ?? []) {
      if (dfs(v)) return true;
    }
    stack.delete(u);
    return false;
  }

  for (const n of nodes) {
    if (!visited.has(n) && dfs(n)) return true;
  }
  return false;
}

/** Prerequisites of taskId (transitive), following outgoing edges. */
export function transitivePrerequisites(taskId: string, outgoing: Map<string, Set<string>>): Set<string> {
  const out = new Set<string>();
  const stack = [...(outgoing.get(taskId) ?? [])];
  while (stack.length) {
    const p = stack.pop()!;
    if (out.has(p)) continue;
    out.add(p);
    for (const pp of outgoing.get(p) ?? []) stack.push(pp);
  }
  return out;
}

/** Tasks that depend on taskId directly or indirectly (downstream). */
export function transitiveDependents(taskId: string, childrenOf: Map<string, Set<string>>): Set<string> {
  const out = new Set<string>();
  const stack = [...(childrenOf.get(taskId) ?? [])];
  while (stack.length) {
    const c = stack.pop()!;
    if (out.has(c)) continue;
    out.add(c);
    for (const cc of childrenOf.get(c) ?? []) stack.push(cc);
  }
  return out;
}

export function wouldCreateCycleWithNewTask(
  baseOutgoing: Map<string, Set<string>>,
  newTaskId: string,
  prerequisites: string[],
  allActiveTaskIds: Set<string>,
): boolean {
  const next = new Map<string, Set<string>>();
  for (const [k, v] of baseOutgoing) next.set(k, new Set(v));
  for (const id of allActiveTaskIds) {
    if (!next.has(id)) next.set(id, new Set());
  }
  if (!next.has(newTaskId)) next.set(newTaskId, new Set());
  const s = new Set(next.get(newTaskId));
  for (const p of prerequisites) s.add(p);
  next.set(newTaskId, s);
  const nodes = new Set<string>(next.keys());
  for (const p of prerequisites) nodes.add(p);
  nodes.add(newTaskId);
  return hasCycle(nodes, next);
}

export function wouldCreateCycleAfterReplaceEdges(
  baseOutgoing: Map<string, Set<string>>,
  taskId: string,
  newPrerequisites: string[],
  allActiveTaskIds: Set<string>,
): boolean {
  const next = new Map<string, Set<string>>();
  for (const [k, v] of baseOutgoing) next.set(k, new Set(v));
  for (const id of allActiveTaskIds) {
    if (!next.has(id)) next.set(id, new Set());
  }
  if (!next.has(taskId)) next.set(taskId, new Set());
  next.set(taskId, new Set(newPrerequisites));
  const nodes = new Set<string>(next.keys());
  for (const p of newPrerequisites) nodes.add(p);
  return hasCycle(nodes, next);
}

export function isTaskBlocked(
  taskId: string,
  outgoing: Map<string, Set<string>>,
  statusById: Map<string, TaskStatus>,
): boolean {
  for (const p of transitivePrerequisites(taskId, outgoing)) {
    if (statusById.get(p) !== TaskStatus.COMPLETED) return true;
  }
  return false;
}
