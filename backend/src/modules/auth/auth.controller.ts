import type { Request, Response } from "express";
import * as authService from "./auth.service.js";
import {
  loginBodySchema,
  logoutBodySchema,
  refreshBodySchema,
  registerBodySchema,
} from "./auth.schemas.js";

export async function register(req: Request, res: Response) {
  const body = registerBodySchema.parse(req.body);
  const result = await authService.register(body.email, body.password);
  res.status(201).json(result);
}

export async function login(req: Request, res: Response) {
  const body = loginBodySchema.parse(req.body);
  const result = await authService.login(body.email, body.password);
  res.status(200).json(result);
}

export async function refresh(req: Request, res: Response) {
  const body = refreshBodySchema.parse(req.body);
  const result = await authService.refresh(body.refresh_token);
  res.status(200).json(result);
}

export async function logout(req: Request, res: Response) {
  const body = logoutBodySchema.parse(req.body);
  await authService.logout(body.refresh_token);
  res.status(204).send();
}
