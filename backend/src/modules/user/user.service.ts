import { prisma } from "../../lib/prisma.js";
import { HttpError } from "../../lib/http-error.js";
import { userPublic } from "./user.serializer.js";

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new HttpError(404, "NOT_FOUND", "User not found");
  return userPublic(user);
}
