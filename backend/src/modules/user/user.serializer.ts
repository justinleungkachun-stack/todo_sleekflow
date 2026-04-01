import type { User } from "../../generated/prisma/client.js";

export function userPublic(u: User) {
  return {
    id: u.id,
    email: u.email,
    last_sign_in_at: u.lastSignInAt?.toISOString() ?? null,
    created_at: u.createdAt.toISOString(),
    updated_at: u.updatedAt.toISOString(),
  };
}
