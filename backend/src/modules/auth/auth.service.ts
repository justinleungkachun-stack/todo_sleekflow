import { env } from "../../config/env.js";
import { generateRefreshToken, hashToken } from "../../lib/crypto-token.js";
import { HttpError } from "../../lib/http-error.js";
import { signAccessToken, accessExpiresInSeconds } from "../../lib/jwt.js";
import { hashPassword, verifyPassword } from "../../lib/password.js";
import { prisma } from "../../lib/prisma.js";
import { userPublic } from "../user/user.serializer.js";

const TOKEN_TYPE = "Bearer" as const;

const normalizeEmail = (email: string) => email.trim().toLowerCase();

function refreshExpiresAt(): Date {
  const d = new Date();
  d.setDate(d.getDate() + env.REFRESH_TOKEN_EXPIRES_DAYS);
  return d;
}

function authTokens(userId: string, rawRefresh: string) {
  return {
    access_token: signAccessToken(userId),
    refresh_token: rawRefresh,
    expires_in: accessExpiresInSeconds(),
    token_type: TOKEN_TYPE,
  };
}

async function issueTokens(userId: string) {
  const rawRefresh = generateRefreshToken();
  const tokenHash = hashToken(rawRefresh);
  await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash,
      expiresAt: refreshExpiresAt(),
    },
  });
  return authTokens(userId, rawRefresh);
}

export async function register(email: string, password: string) {
  const normalized = normalizeEmail(email);
  const passwordHash = await hashPassword(password);
  let user;
  try {
    user = await prisma.user.create({
      data: { email: normalized, passwordHash },
    });
  } catch (e: unknown) {
    if (e && typeof e === "object" && "code" in e && (e as { code: string }).code === "P2002") {
      throw new HttpError(409, "EMAIL_TAKEN", "An account with this email already exists");
    }
    throw e;
  }
  const tokens = await issueTokens(user.id);
  return { ...tokens, user: userPublic(user) };
}

export async function login(email: string, password: string) {
  const normalized = normalizeEmail(email);
  const user = await prisma.user.findUnique({ where: { email: normalized } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    throw new HttpError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  }
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { lastSignInAt: new Date() },
  });
  const tokens = await issueTokens(updated.id);
  return { ...tokens, user: userPublic(updated) };
}

export async function refresh(refreshTokenRaw: string) {
  const tokenHash = hashToken(refreshTokenRaw);
  const row = await prisma.refreshToken.findFirst({
    where: {
      tokenHash,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
  });
  if (!row) {
    throw new HttpError(401, "INVALID_REFRESH", "Invalid or expired refresh token");
  }
  await prisma.refreshToken.update({
    where: { id: row.id },
    data: { revokedAt: new Date() },
  });
  const rawRefresh = generateRefreshToken();
  const newHash = hashToken(rawRefresh);
  await prisma.refreshToken.create({
    data: {
      userId: row.userId,
      tokenHash: newHash,
      expiresAt: refreshExpiresAt(),
    },
  });
  return authTokens(row.userId, rawRefresh);
}

export async function logout(refreshTokenRaw: string) {
  const tokenHash = hashToken(refreshTokenRaw);
  await prisma.refreshToken.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}
