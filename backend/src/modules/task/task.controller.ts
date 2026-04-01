import type { Request, Response } from "express";
import { z } from "zod";
import {
  bulkStatusBodySchema,
  createTaskBodySchema,
  listTasksQuerySchema,
  patchTaskBodySchema,
} from "./task.schemas.js";
import * as taskService from "./task.service.js";

const taskIdParam = z.object({
  taskId: z.string().uuid(),
});

export async function list(req: Request, res: Response) {
  const query = listTasksQuerySchema.parse(req.query);
  const result = await taskService.listTasks(req.userId!, query);
  res.json(result);
}

export async function create(req: Request, res: Response) {
  const body = createTaskBodySchema.parse(req.body);
  const task = await taskService.createTask(req.userId!, body);
  res.status(201).json(task);
}

export async function getOne(req: Request, res: Response) {
  const { taskId } = taskIdParam.parse(req.params);
  const task = await taskService.getTask(req.userId!, taskId);
  res.json(task);
}

export async function update(req: Request, res: Response) {
  const { taskId } = taskIdParam.parse(req.params);
  const body = patchTaskBodySchema.parse(req.body);
  const task = await taskService.updateTask(req.userId!, taskId, body);
  res.json(task);
}

export async function remove(req: Request, res: Response) {
  const { taskId } = taskIdParam.parse(req.params);
  await taskService.softDeleteTask(req.userId!, taskId);
  res.status(204).send();
}

export async function bulkStatus(req: Request, res: Response) {
  const body = bulkStatusBodySchema.parse(req.body);
  const result = await taskService.bulkSetStatus(req.userId!, body.target_status, body.task_ids);
  res.json(result);
}
