import { type Prisma } from "../../generated/prisma/client.js";

export const taskInclude = {
  dependencies: { select: { dependsOnTaskId: true } },
  dependents: { select: { taskId: true } },
} satisfies Prisma.TaskInclude;
