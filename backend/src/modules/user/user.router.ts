import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { asyncHandler } from "../../utils/async-handler.js";
import * as userController from "./user.controller.js";

export const userRouter = Router();

userRouter.get("/me", authenticate, asyncHandler(userController.me));
