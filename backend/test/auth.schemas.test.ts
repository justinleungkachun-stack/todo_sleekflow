import { describe, expect, it } from "vitest";
import {
  loginBodySchema,
  refreshBodySchema,
  registerBodySchema,
} from "../src/modules/auth/auth.schemas.js";

describe("auth.schemas", () => {
  it("registerBodySchema accepts valid email and password", () => {
    const r = registerBodySchema.safeParse({ email: "a@b.co", password: "password12" });
    expect(r.success).toBe(true);
  });

  it("registerBodySchema rejects short password", () => {
    const r = registerBodySchema.safeParse({ email: "a@b.co", password: "short" });
    expect(r.success).toBe(false);
  });

  it("registerBodySchema rejects invalid email", () => {
    const r = registerBodySchema.safeParse({ email: "not-an-email", password: "password12" });
    expect(r.success).toBe(false);
  });

  it("refreshBodySchema requires refresh_token", () => {
    expect(refreshBodySchema.safeParse({}).success).toBe(false);
    expect(refreshBodySchema.safeParse({ refresh_token: "tok" }).success).toBe(true);
  });

  it("loginBodySchema matches register rules", () => {
    expect(
      loginBodySchema.safeParse({ email: "user@example.com", password: "password12" }).success,
    ).toBe(true);
  });
});
