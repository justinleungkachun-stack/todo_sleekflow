# Database schema (PostgreSQL)

---

## Entity diagram (logical)

```mermaid
erDiagram
    User {
        id uuid PK
        email varchar UK
        password_hash varchar
        last_sign_in_at timestamp
        created_at timestamp
        updated_at timestamp
    }

    Task {
        id uuid PK
        user_id uuid FK
        name varchar
        description text
        due_date timestamp
        status TaskStatus
        priority TaskPriority
        is_recurring boolean
        recurrence_unit RecurrenceUnit
        recurrence_step int
        deleted_at timestamp
        created_at timestamp
        updated_at timestamp
    }

    TaskDependency {
        id uuid PK
        task_id uuid FK
        depends_on_task_id uuid FK
        created_at timestamp
    }

    RefreshToken {
        id uuid PK
        user_id uuid FK
        token_hash varchar
        expires_at timestamp
        revoked_at timestamp
        created_at timestamp
    }

    User ||--o{ Task : "user_id"
    User ||--o{ RefreshToken : "user_id"
    Task ||--o{ TaskDependency : "task_id / depends_on_task_id"
```

---

## Enum types (PostgreSQL)

Prisma creates PostgreSQL enums with **PascalCase** names (not `task_status`):

| PostgreSQL type | Values |
| --------------- | ------ |
| `"TaskStatus"` | `NOT_STARTED`, `IN_PROGRESS`, `COMPLETED`, `ARCHIVED` |
| `"TaskPriority"` | `LOW`, `MEDIUM`, `HIGH` |
| `"RecurrenceUnit"` | `DAY`, `WEEK`, `MONTH` |


---

## Table: `"user"`

| Column | SQL type | Constraints | Notes |
| ------ | -------- | ----------- | ----- |
| `id` | `UUID` | `PRIMARY KEY` | |
| `email` | `VARCHAR(320)` | `NOT NULL`, **unique** | Normalized to lowercase in app on register/login |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | bcrypt (see backend `password` helper) |
| `last_sign_in_at` | `TIMESTAMP(3)` | nullable | Set on successful sign-in |
| `created_at` | `TIMESTAMP(3)` | `NOT NULL`, default `CURRENT_TIMESTAMP` | |
| `updated_at` | `TIMESTAMP(3)` | `NOT NULL` | Prisma `@updatedAt` |

**Indexes**

- Unique index on `email` (`user_email_key`).

**Relations**

- One-to-many: `task`, `refresh_token` (both `ON DELETE CASCADE` from `user`).

---

## Table: `"task"`

| Column | SQL type | Constraints | Notes |
| ------ | -------- | ----------- | ----- |
| `id` | `UUID` | `PRIMARY KEY` | |
| `user_id` | `UUID` | `NOT NULL`, FK → `"user"("id")` | Owner; **`ON DELETE CASCADE`** |
| `name` | `VARCHAR(500)` | `NOT NULL` | |
| `description` | `TEXT` | nullable | |
| `due_date` | `TIMESTAMP(3)` | nullable | |
| `status` | `"TaskStatus"` | `NOT NULL`, default `'NOT_STARTED'` | |
| `priority` | `"TaskPriority"` | `NOT NULL`, default `'MEDIUM'` | |
| `is_recurring` | `BOOLEAN` | `NOT NULL`, default `false` | |
| `recurrence_unit` | `"RecurrenceUnit"` | nullable | Validated in app when `is_recurring` |
| `recurrence_step` | `INTEGER` | nullable | ≥ 1 when recurring (app validation) |
| `deleted_at` | `TIMESTAMP(3)` | nullable | Soft delete |
| `created_at` | `TIMESTAMP(3)` | `NOT NULL`, default `CURRENT_TIMESTAMP` | |
| `updated_at` | `TIMESTAMP(3)` | `NOT NULL` | Prisma `@updatedAt` |

**Indexes**

- `task_user_id_idx` on `(user_id)`.

**Relations**

- `task_dependency` rows where this task is the dependent (`task_id`) or the prerequisite (`depends_on_task_id`), both with **`ON DELETE CASCADE`**.

---

## Table: `"task_dependency"`

Directed edge: **task `task_id` depends on prerequisite `depends_on_task_id`.**  
Example: C depends on B → row `(task_id = C, depends_on_task_id = B)`.

| Column | SQL type | Constraints | Notes |
| ------ | -------- | ----------- | ----- |
| `id` | `UUID` | `PRIMARY KEY` | |
| `task_id` | `UUID` | `NOT NULL`, FK → `"task"("id")` | Dependent task; **`ON DELETE CASCADE`** |
| `depends_on_task_id` | `UUID` | `NOT NULL`, FK → `"task"("id")` | Prerequisite task; **`ON DELETE CASCADE`** |
| `created_at` | `TIMESTAMP(3)` | `NOT NULL`, default `CURRENT_TIMESTAMP` | |

**Constraints**

- **Unique:** `(task_id, depends_on_task_id)` — one edge per pair (`task_dependency_task_id_depends_on_task_id_key`).
- **Check:** `task_id <> depends_on_task_id` — no self-dependency (`task_dependency_no_self`).

**Indexes**

- `task_dependency_task_id_idx` on `(task_id)`.
- `task_dependency_depends_on_task_id_idx` on `(depends_on_task_id)`.

**Application rules**

- **Same owner:** Both endpoints must belong to the same user; enforced in the task service (no cross-user links).
- **Cycles:** Detected and rejected in application code (returns **400**); not a DB constraint.

---

## Table: `"refresh_token"`

Used for JWT **refresh**, **rotation**, and **revocation** (`Requirement.md` §D). Persisted refresh metadata only (hashed token); not a per-request session store.

| Column | SQL type | Constraints | Notes |
| ------ | -------- | ----------- | ----- |
| `id` | `UUID` | `PRIMARY KEY` | |
| `user_id` | `UUID` | `NOT NULL`, FK → `"user"("id")` | **`ON DELETE CASCADE`** |
| `token_hash` | `VARCHAR(64)` | `NOT NULL` | SHA-256 hex of raw refresh token |
| `expires_at` | `TIMESTAMP(3)` | `NOT NULL` | |
| `revoked_at` | `TIMESTAMP(3)` | nullable | Set on logout, rotation, etc. |
| `created_at` | `TIMESTAMP(3)` | `NOT NULL`, default `CURRENT_TIMESTAMP` | |

**Indexes**

- `refresh_token_user_id_idx` on `(user_id)`.
- `refresh_token_token_hash_idx` on `(token_hash)` — lookup on refresh/logout.
