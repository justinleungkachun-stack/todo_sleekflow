import type { Request, Response } from "express";
import * as userService from "./user.service.js";

export async function me(req: Request, res: Response) {
  const user = await userService.getMe(req.userId!);
  res.json(user);
}
