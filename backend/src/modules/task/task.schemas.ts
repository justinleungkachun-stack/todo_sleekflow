import { z } from "zod";
import { TaskPriority, TaskStatus, RecurrenceUnit } from "../../generated/prisma/client.js";

const uuid = z.string().uuid();

export const taskStatusSchema = z.nativeEnum(TaskStatus);
export const taskPrioritySchema = z.nativeEnum(TaskPriority);
export const recurrenceUnitSchema = z.nativeEnum(RecurrenceUnit);

export const listTasksQuerySchema = z.object({
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  due_from: z.string().datetime().optional(),
  due_to: z.string().datetime().optional(),
  blocked: z
    .union([z.literal("true"), z.literal("false")])
    .optional()
    .transform((v) => v === "true"),
  include_deleted: z
    .union([z.literal("true"), z.literal("false")])
    .optional()
    .transform((v) => v === "true"),
  /** Comma-separated `field:asc|desc` (e.g. `due_date:asc,created_at:desc`). When set and valid, overrides `sort`/`order`. */
  orderby: z.string().max(500).optional(),
  sort: z.enum(["due_date", "priority", "status", "name", "created_at"]).default("created_at"),
  order: z.enum(["asc", "desc"]).default("desc"),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export const createTaskBodySchema = z
  .object({
    name: z.string().min(1).max(500),
    description: z.string().nullable().optional(),
    due_date: z.string().datetime().nullable().optional(),
    status: taskStatusSchema.optional(),
    priority: taskPrioritySchema.optional(),
    is_recurring: z.boolean().optional(),
    recurrence_unit: recurrenceUnitSchema.nullable().optional(),
    recurrence_step: z.number().int().min(1).nullable().optional(),
    depends_on_task_ids: z.array(uuid).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.is_recurring) {
      if (data.recurrence_unit == null) {
        ctx.addIssue({ code: "custom", message: "recurrence_unit required when is_recurring is true", path: ["recurrence_unit"] });
      }
      const step = data.recurrence_step;
      if (typeof step !== "number" || step < 1) {
        ctx.addIssue({ code: "custom", message: "recurrence_step must be >= 1 when is_recurring is true", path: ["recurrence_step"] });
      }
    }
  });

export const patchTaskBodySchema = z.object({
  name: z.string().min(1).max(500).optional(),
  description: z.string().nullable().optional(),
  due_date: z.string().datetime().nullable().optional(),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  is_recurring: z.boolean().optional(),
  recurrence_unit: recurrenceUnitSchema.nullable().optional(),
  recurrence_step: z.number().int().min(1).nullable().optional(),
  depends_on_task_ids: z.array(uuid).optional(),
});

/** String literals (not `nativeEnum`) so output stays `string[]` / a real status union even when Prisma client types are unavailable. */
export const bulkStatusBodySchema = z.object({
  target_status: z.enum(["NOT_STARTED", "IN_PROGRESS", "COMPLETED", "ARCHIVED"]),
  task_ids: z.array(z.string().uuid()).min(1),
});

export type BulkStatusBody = z.infer<typeof bulkStatusBodySchema>;
