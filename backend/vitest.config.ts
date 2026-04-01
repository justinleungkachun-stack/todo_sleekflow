import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

export default defineConfig(({ mode }) => {
  const loaded = loadEnv(mode, process.cwd(), "");
  const jwtSecret =
    loaded.JWT_SECRET && loaded.JWT_SECRET.length >= 32
      ? loaded.JWT_SECRET
      : "0123456789abcdef0123456789abcdef";

  return {
    test: {
      environment: "node",
      include: ["test/**/*.test.ts"],
      env: {
        NODE_ENV: "test",
        JWT_SECRET: jwtSecret,
        DATABASE_URL:
          loaded.DATABASE_URL ?? "postgresql://todo:todo@127.0.0.1:5432/todo_sleekflow",
        ACCESS_TOKEN_EXPIRES_SEC: loaded.ACCESS_TOKEN_EXPIRES_SEC || "900",
        REFRESH_TOKEN_EXPIRES_DAYS: loaded.REFRESH_TOKEN_EXPIRES_DAYS || "7",
      },
    },
  };
});
