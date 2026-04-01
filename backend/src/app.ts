import express from "express";
import cors from "cors";
import { v1Router } from "./routes/v1.js";
import { errorHandler } from "./middleware/error-handler.js";

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.use("/api/v1", v1Router);
  app.use(errorHandler);
  return app;
}
