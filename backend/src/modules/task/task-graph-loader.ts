import { prisma } from "../../lib/prisma.js";
import { buildDependencyMaps } from "./task-graph.js";
import type { TaskGraphSlice } from "./task.serializer.js";

export async function loadActiveGraph(userId: string) {
  const tasks = await prisma.task.findMany({
    where: { userId, deletedAt: null },
    select: { id: true, status: true },
  });
  const ids = new Set(tasks.map((t) => t.id));
  const deps = await prisma.taskDependency.findMany({
    where: {
      task: { userId, deletedAt: null },
      prerequisite: { userId, deletedAt: null },
    },
    select: { taskId: true, dependsOnTaskId: true },
  });
  const { outgoing, childrenOf } = buildDependencyMaps(deps, ids);
  const statusById = new Map(tasks.map((t) => [t.id, t.status] as const));
  return { ids, outgoing, childrenOf, statusById };
}

export function graphSlice(graph: Awaited<ReturnType<typeof loadActiveGraph>>): TaskGraphSlice {
  return {
    outgoing: graph.outgoing,
    childrenOf: graph.childrenOf,
    statusById: graph.statusById,
  };
}
