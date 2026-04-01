import { describe, expect, it } from "vitest";
import { signAccessToken, verifyAccessToken } from "../src/lib/jwt.js";

describe("jwt", () => {
  it("round-trips user id in access token", () => {
    const userId = "550e8400-e29b-41d4-a716-446655440000";
    const token = signAccessToken(userId);
    expect(verifyAccessToken(token).sub).toBe(userId);
  });

  it("rejects tampered token", () => {
    const token = signAccessToken("550e8400-e29b-41d4-a716-446655440000");
    const tampered = token.slice(0, -4) + "xxxx";
    expect(() => verifyAccessToken(tampered)).toThrow();
  });
});
