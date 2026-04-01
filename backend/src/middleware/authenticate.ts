import type { RequestHandler } from "express";
import { HttpError } from "../lib/http-error.js";
import { verifyAccessToken } from "../lib/jwt.js";

const BEARER_PREFIX = "Bearer ";

export const authenticate: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith(BEARER_PREFIX)) {
    next(new HttpError(401, "UNAUTHORIZED", "Missing or invalid Authorization header"));
    return;
  }
  const token = header.slice(BEARER_PREFIX.length).trim();
  if (!token) {
    next(new HttpError(401, "UNAUTHORIZED", "Missing access token"));
    return;
  }
  try {
    const { sub } = verifyAccessToken(token);
    req.userId = sub;
    next();
  } catch {
    next(new HttpError(401, "UNAUTHORIZED", "Invalid or expired access token"));
  }
};
