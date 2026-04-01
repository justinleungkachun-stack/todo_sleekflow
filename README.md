# Todo List

Minimal steps to run the **Postgres + API + web UI** stack with Docker Compose.

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or Docker Engine + Compose v2)

## Run the demo

From the **repository root**:

```bash
docker compose up --build
```

Wait until the `api` service has applied migrations and is listening. Then open the app in a browser:

**http://localhost:8080**

The UI is served by the `frontend` container (nginx) and proxies **`/api`** to the API, so use that URL (not only the API port).

- **API (direct):** http://localhost:3000 — e.g. `GET http://localhost:3000/health`
- **Postgres (from your machine), Compose defaults:**
  - **Username:** `todo`
  - **Password:** `todo`
  - **Database name:** `todo_sleekflow`
  - **Host / port:** `localhost` / `5432`
  - **Connection URL:** `postgresql://todo:todo@localhost:5432/todo_sleekflow?schema=public`

## Stop

```bash
docker compose down
```

To remove the database volume as well:

```bash
docker compose down -v
```

## Run tests (backend)

From the **`backend/`** directory (install dependencies once with `npm install`):

```bash
cd backend
npm test
```

Tests are **Vitest** unit tests in `backend/test/` (no running database required for the default suite).

---

More detail (requirements, schema, decisions): see the **`document/`** folder.
