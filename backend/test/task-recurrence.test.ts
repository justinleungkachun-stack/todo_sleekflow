import { describe, expect, it } from "vitest";
import { RecurrenceUnit } from "../src/generated/prisma/client.js";
import { nextDueDate } from "../src/modules/task/task-recurrence.js";

describe("nextDueDate", () => {
  it("adds step days in UTC", () => {
    const from = new Date(Date.UTC(2026, 0, 10, 12, 0, 0));
    const next = nextDueDate(from, RecurrenceUnit.DAY, 3);
    expect(next.toISOString()).toBe(new Date(Date.UTC(2026, 0, 13, 12, 0, 0)).toISOString());
  });

  it("adds step weeks", () => {
    const from = new Date(Date.UTC(2026, 0, 10, 0, 0, 0));
    const next = nextDueDate(from, RecurrenceUnit.WEEK, 2);
    expect(next.toISOString()).toBe(new Date(Date.UTC(2026, 0, 24, 0, 0, 0)).toISOString());
  });

  it("adds step months", () => {
    const from = new Date(Date.UTC(2026, 0, 15, 0, 0, 0));
    const next = nextDueDate(from, RecurrenceUnit.MONTH, 1);
    expect(next.getUTCMonth()).toBe(1);
    expect(next.getUTCDate()).toBe(15);
  });
});
