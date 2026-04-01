# Requirements

## 1. Functional requirements

### A. Data schema & CRUD

**User**

- `id` (UUID), unique `email`, `password_hash`, `created_at`, `updated_at`, `last_sign_in_at` (last successful sign-in; nullable until first sign-in if modeled that way)
- Never store plaintext passwords

**Task**

- `id` (UUID), `user_id` (FK), `name`, `description`, `due_date`, `status`, `priority`
- Recurring: `is_recurring`, `recurrence_unit` (`day` | `week` | `month`), `recurrence_step` (integer ≥ 1)
- `deleted_at`, `created_at`, `updated_at`

**Enums**

- **Status:** Not Started, In Progress, Completed, Archived
- **Priority:** Low, Medium, High

**Soft delete:** set `deleted_at`; no hard deletes

---

### B. Task dependencies

**Model**

- Directed many-to-many: multiple parents and children per task, multi-hop chains, shared prerequisites
- Edge direction: prerequisite → dependent (e.g. C → B → A: C depends on B, B on A)
- No cycles; invalid operations → **400 Bad Request** unless noted otherwise

**Terms**

- **Transitive parents / dependents:** all nodes reachable upstream or downstream (any depth, branches included)

**Status transition rules**

- **→ Completed:** only if every transitive parent is Completed
- **→ Archived:** only if every transitive dependent is Archived
- **Completed → Not Started / In Progress:** blocked if any transitive dependent is Completed
- In Progress is not gated by parents in this spec; leaving Archived is unspecified

**Quick reference**

| Transition | Condition |
| ---------- | --------- |
| → Completed | All transitive parents Completed |
| → Archived | All transitive dependents Archived |
| Completed → NS / IP | No transitive dependent Completed |

*“Not Completed” includes Not Started, In Progress, and Archived.*

---

### C. Recurring tasks

- Recurrence applies only to the task where it is set; completing advances **that** task’s next instance only (not linked parents/children by default)
- Schedule: every 1 day/week/month or custom every X (`recurrence_unit` + `recurrence_step`); on Completed, advance by X of that unit
- Reject invalid recurrence (`recurrence_step` < 1 or missing unit/step)

---

### D. Authentication

- Register / sign-in: email + password; validation; duplicate email → clear error (**409** or **400**); store password hash only; on successful sign-in set `last_sign_in_at`
- Stateless access: authorize each request with **access JWT** only (e.g. `user_id`, expiry)—no in-memory session or access-token session store; any instance may serve any request
- Tokens: short-lived access JWT + longer-lived refresh; **`POST /auth/refresh`** (or equivalent) for new access (rotation optional); invalid/expired access → **401**
- Refresh: persist metadata for lifecycle (issue, rotation, revocation)—hashed in DB—not per-request session; support sign-out and password change; no logging of refresh tokens; HTTPS; document cookie vs client storage
- Scope: users only their own tasks; others’ data → **403** or **404**
- Sign-out: revoke refresh server-side where applicable; clear client tokens; short access TTL; HTTPS in production

---

### E. Lists & scale

- Filter: status, priority, due date, blocked state
- Sort: due date, priority, status, name
- Paginate (`limit` / `offset`) for large lists (e.g. 10k+)

---

### F. Bulk status (web)

- User picks target status and tasks; bulk API validates **per task** like single PATCH; response returns successes/failures
- UI: only eligible tasks selectable; ineligible rows disabled/greyed
- Server drives eligibility: list/detail include `allowed_next_statuses` and `next_status_denials`; client must not reimplement dependency rules

---

### G. Live updates (demo)

- Same account on another tab/device sees changes without manual refresh (within delay below)
- Client refetches task list every **5s** while tasks view is active; server stays stateless (no push / realtime infra required)
- Acceptable: ~5s lag. Optional: pause when tab hidden; refetch after local mutation; stop polling on **401** until session recovered

---

## 2. Non-functional requirements

- **Concurrency:** safe use with multiple clients per user
- **Architecture:** stateless HTTP API for access (JWT); refresh/revocation data in DB only
- **Live UI:** document 5s polling; optional pause when hidden / refetch after mutation
- **Errors:** centralized API error handling
- **Docs:** `document/swagger.yaml` (OpenAPI 3) for Swagger UI / tooling; `document/postmanCollection.json` for Postman
- **Tests:** automated tests for dependencies, auth (access, refresh, revocation), bulk status, list API (auth, scoping, polling-friendly behavior)
