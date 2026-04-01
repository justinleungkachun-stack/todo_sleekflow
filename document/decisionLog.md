# Decision log — pre-development planning

## 1. Steps (Planned workflow)

Order used to go from idea to integrated demo:

| #   | Step                       |
| --- | -------------------------- |
| 1   | **Understand requirement** |
| 2   | **Fix scope**              |
| 3   | **Make assumptions**       |
| 4   | **Select tech stack**      |
| 5   | **Create database schema** |
| 6   | **Create API contract**    |
| 7   | **Develop backend**        |
| 8   | **Conduct API testing**    |
| 9   | **Develop frontend**       |
| 10  | **Conduct integration**    |
| 11  | **Write documents**        |

**Remark:** Implementation and documentation in this repo were assisted by a **Cursor** coding agent.

---

## 2. Scope

### Core features

- **TODO management** — Create, read, update tasks; statuses and priorities; per-user task lists.
- **Recurring tasks** — Recurrence unit/step; next instance on complete (scoped to that task only).
- **Task dependencies** — Directed graph, cycle prevention, transitive rules for status changes.
- **Filtering and sorting** — Filter by status, priority, due range, blocked; sort; paginated lists.
- **Web UI**

### Non-functional requirements

- **Multi-user access** — Many users and many clients (e.g. tabs) can use the system concurrently; each user’s data is isolated.
- **Soft delete** — Tasks are hidden via `deleted_at`, not hard-deleted.
- **Scale (10,000+ items)** — List API supports `limit` / `offset` and server-side filters so the client does not load all rows at once.

### Nice-to-have features

- **User authentication and registration** — Register, login, JWT access + refresh, logout.
- **Real-time updates** across browser tabs or users — demo uses **5s polling** on the task list.
- **Bulk operations** — Bulk status change with per-task validation.
- **Docker setup** — Compose for Postgres + API + web UI.
- **Backend unit tests** — Automated unit test.

---

## 3. Assumptions

| #   | Assumption                                                             |
| --- | ---------------------------------------------------------------------- |
| A1  | **Description and due date are nullable**                              |
| A2  | **Task dependencies can be more than one level**                       |
| A3  | **Recurring behaviour does not extend to dependents or prerequisites** |
| A4  | **Completed transition rules use the whole prerequisite chain**        |
| A5  | **Archived transition rules use the whole dependent chain**            |
| A6  | **Reopening Completed** is constrained by **transitive dependents**    |

---

## 4. Tech stack — choices, reasons, tradeoffs


| Layer      | Choice                   | Why                                                                     |
| ---------- | ------------------------ | ----------------------------------------------------------------------- |
| API        | **Express + TypeScript** | Rapid development with minimalist framework.                            |
| DB         | **PostgreSQL**           | Solid for relational data, constraints, and pairs well with Prisma.     |
| ORM        | **Prisma**               | Migrations, type-safe client, clear schema as code.                     |
| Validation | **Zod**                  | Shareable schemas at boundary (query/body); good errors for middleware. |
| Frontend   | **React + TypeScript**   | Fast dev UX, standard component model.                                  |
| Styling    | **Tailwind CSS**         | Rapid UI iteration; consistent spacing/typography.                      |
| Tests      | **Vitest** (backend)     | Native ESM/TS fit; similar API to Jest (named in requirements).         |
| Packaging  | **Docker Compose**       |                                                                         |


---

## 5. Features for improvement

### Live task list: why **5s polling** in the demo

The UI refreshes the task list on a fixed `**setInterval` (~5 seconds)** while the dashboard is mounted (`use-dashboard-tasks`). 

| Reason               | Explanation                                                                                                                                                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Demo scope**       | `Requirement.md` explicitly allows a simple mechanism: refetch the existing list API on an interval; lag up to ~5s is acceptable for a demo.                                                                                   |
| **Stateless API**    | Every refresh is a normal **GET** with the **access JWT**. The server does not hold per-client push state, sticky WebSocket sessions, or an in-memory fan-out registry—aligned with the **stateless HTTP + JWT** architecture. |
| **Predictable load** | Steady, bounded read pattern; easier to reason about than bursty push at scale (until you optimize with caching/ETag).                                                                                                         |


Polling is a **baseline**, not an ideal production realtime strategy.

---

### Alternatives to fixed polling (pros / cons)


| Approach                                                                       | Pros                                                                                                             | Cons                                                                                                                                                                   |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Refetch on focus / visibility** (`document.visibilityState`, `window` focus) | No background traffic while the tab is hidden; trivial to combine with existing `load()`; still fully stateless. | Another tab can change data while this tab stays visible—no update until user switches tabs or triggers an action; not “live” while staring at the screen.             |
| **SSE (Server-Sent Events)**                                                   | One-way server → browser over HTTP; simpler than full duplex for “list changed”.                                 | Long-lived connections; **multiple API instances** need a shared pub/sub (e.g. Redis) or sticky sessions to broadcast—**weakens “pure stateless”** at the edge.        |
| **WebSockets**                                                                 | True bidirectional; good for collaborative UIs.                                                                  | Same scale-out story as SSE; more client/server complexity; usually overkill for “refresh my list”.                                                                    |
