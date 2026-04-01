import { Router } from "express";
import { authRouter } from "../modules/auth/auth.router.js";
import { userRouter } from "../modules/user/user.router.js";
import { taskRouter } from "../modules/task/task.router.js";

export const v1Router = Router();

v1Router.use("/auth", authRouter);
v1Router.use("/users", userRouter);
v1Router.use("/tasks", taskRouter);
