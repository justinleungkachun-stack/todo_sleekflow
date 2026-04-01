import { config as loadEnv } from "dotenv";
import { z } from "zod";

loadEnv();

const schema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  ACCESS_TOKEN_EXPIRES_SEC: z.coerce.number().default(900),
  REFRESH_TOKEN_EXPIRES_DAYS: z.coerce.number().default(7),
});

export type Env = z.infer<typeof schema>;

export const env: Env = schema.parse(process.env);
