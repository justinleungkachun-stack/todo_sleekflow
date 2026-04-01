import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { asyncHandler } from "../../utils/async-handler.js";
import * as taskController from "./task.controller.js";

export const taskRouter = Router();

taskRouter.use(authenticate);

taskRouter.get("/", asyncHandler(taskController.list));
taskRouter.post("/", asyncHandler(taskController.create));
taskRouter.post("/bulk/status", asyncHandler(taskController.bulkStatus));
taskRouter.get("/:taskId", asyncHandler(taskController.getOne));
taskRouter.patch("/:taskId", asyncHandler(taskController.update));
taskRouter.delete("/:taskId", asyncHandler(taskController.remove));
