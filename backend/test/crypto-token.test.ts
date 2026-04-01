import { describe, expect, it } from "vitest";
import { generateRefreshToken, hashToken } from "../src/lib/crypto-token.js";

describe("crypto-token", () => {
  it("hashToken is deterministic", () => {
    expect(hashToken("same-raw")).toBe(hashToken("same-raw"));
  });

  it("hashToken differs for different inputs", () => {
    expect(hashToken("a")).not.toBe(hashToken("b"));
  });

  it("generateRefreshToken returns non-empty url-safe string", () => {
    const t = generateRefreshToken();
    expect(t.length).toBeGreaterThan(20);
    expect(t).toMatch(/^[A-Za-z0-9_-]+$/);
  });
});
