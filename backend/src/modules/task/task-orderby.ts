import { type Prisma } from "../../generated/prisma/client.js";
import type { listTasksQuerySchema } from "./task.schemas.js";
import type { z } from "zod";

type ListQuery = z.infer<typeof listTasksQuerySchema>;

const TASK_SORT_FIELD: Record<ListQuery["sort"], keyof Prisma.TaskOrderByWithRelationInput> = {
  due_date: "dueDate",
  created_at: "createdAt",
  priority: "priority",
  status: "status",
  name: "name",
};

const SORT_KEY_RE = /^(due_date|priority|status|name|created_at):(asc|desc)$/;

function orderByFromQuery(query: ListQuery): Prisma.TaskOrderByWithRelationInput {
  const field = TASK_SORT_FIELD[query.sort];
  return { [field]: query.order } as Prisma.TaskOrderByWithRelationInput;
}

export function orderByArrayFromQuery(query: ListQuery): Prisma.TaskOrderByWithRelationInput[] {
  const raw = query.orderby?.trim();
  if (raw) {
    const seen = new Set<string>();
    const out: Prisma.TaskOrderByWithRelationInput[] = [];
    for (const part of raw.split(",")) {
      const seg = part.trim();
      if (!SORT_KEY_RE.test(seg)) continue;
      const [k, o] = seg.split(":") as [keyof typeof TASK_SORT_FIELD, "asc" | "desc"];
      if (seen.has(k)) continue;
      seen.add(k);
      const prismaField = TASK_SORT_FIELD[k];
      out.push({ [prismaField]: o } as Prisma.TaskOrderByWithRelationInput);
    }
    if (out.length > 0) return out;
  }
  return [orderByFromQuery(query)];
}
