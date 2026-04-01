import type { RecurrenceUnit } from "../../generated/prisma/client.js";

export function nextDueDate(from: Date, unit: RecurrenceUnit, step: number): Date {
  const d = new Date(from.getTime());
  switch (unit) {
    case "DAY":
      d.setUTCDate(d.getUTCDate() + step);
      return d;
    case "WEEK":
      d.setUTCDate(d.getUTCDate() + step * 7);
      return d;
    case "MONTH":
      d.setUTCMonth(d.getUTCMonth() + step);
      return d;
    default:
      return d;
  }
}
