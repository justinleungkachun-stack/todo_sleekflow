import { describe, expect, it } from "vitest";
import { listTasksQuerySchema } from "../src/modules/task/task.schemas.js";
import { orderByArrayFromQuery } from "../src/modules/task/task-orderby.js";

describe("orderByArrayFromQuery", () => {
  it("uses sort/order when orderby is absent", () => {
    const q = listTasksQuerySchema.parse({ sort: "name", order: "asc" });
    expect(orderByArrayFromQuery(q)).toEqual([{ name: "asc" }]);
  });

  it("parses comma-separated orderby segments", () => {
    const q = listTasksQuerySchema.parse({
      orderby: "priority:desc,name:asc",
      sort: "created_at",
      order: "desc",
    });
    expect(orderByArrayFromQuery(q)).toEqual([{ priority: "desc" }, { name: "asc" }]);
  });

  it("falls back to sort when orderby is invalid", () => {
    const q = listTasksQuerySchema.parse({
      orderby: "not_a_field:asc",
      sort: "due_date",
      order: "desc",
    });
    expect(orderByArrayFromQuery(q)).toEqual([{ dueDate: "desc" }]);
  });
});
