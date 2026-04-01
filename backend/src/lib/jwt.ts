import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export type AccessPayload = { sub: string };

export function signAccessToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, {
    expiresIn: env.ACCESS_TOKEN_EXPIRES_SEC,
  });
}

export function verifyAccessToken(token: string): AccessPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload & { sub?: string };
  if (typeof decoded.sub !== "string") throw new Error("Invalid token payload");
  return { sub: decoded.sub };
}

export function accessExpiresInSeconds(): number {
  return env.ACCESS_TOKEN_EXPIRES_SEC;
}
