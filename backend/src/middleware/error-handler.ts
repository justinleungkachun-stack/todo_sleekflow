import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { isHttpError } from "../lib/http-error.js";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (isHttpError(err)) {
    res.status(err.statusCode).json({
      error: err.code,
      message: err.message,
      details: err.details ?? undefined,
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      error: "VALIDATION_ERROR",
      message: "Invalid request body or query",
      details: err.flatten(),
    });
    return;
  }

  console.error(err);
  res.status(500).json({
    error: "INTERNAL_ERROR",
    message: "An unexpected error occurred",
  });
};
