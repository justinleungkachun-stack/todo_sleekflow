# Manual test cases

---

## Preconditions

| Item | Notes |
| ---- | ----- |
| API | Backend reachable at the URL the SPA uses (default: Vite proxies `/api` to the API). |
| Browser | Modern Chromium / Firefox / Safari; devtools optional for network inspection. |
| Data | Prefer a disposable user or test DB; some cases need two browser sessions or accounts. |

---

## 1. Routing and shell

### TC-FE-M-01 — Home (`/`) when not authenticated

| Step | Action |
| ---- | ------ |
| 1 | Clear site data / use private window (no tokens). |
| 2 | Open `/`. |

**Expected:** Brief loading state, then the **login** screen (“Welcome back”, email/password fields). No dashboard content.

---

### TC-FE-M-02 — Unknown path redirects to home

| Step | Action |
| ---- | ------ |
| 1 | While logged out, open `/any-unknown-path`. |

**Expected:** URL becomes `/` (or you land on login). No blank error page.

---

### TC-FE-M-03 — Home when already authenticated

| Step | Action |
| ---- | ------ |
| 1 | Sign in successfully. |
| 2 | Navigate to `/`. |

**Expected:** Redirect to **`/dashboard`** without showing the login form.

---

### TC-FE-M-04 — Protected dashboard when logged out

| Step | Action |
| ---- | ------ |
| 1 | Ensure logged out (sign out or clear `localStorage` tokens). |
| 2 | Open `/dashboard` directly. |

**Expected:** Redirect to **`/`** (login). No task list.

---

## 2. Authentication (login page)

### TC-FE-M-05 — Sign in success

| Step | Action |
| ---- | ------ |
| 1 | On login, enter a valid existing user email and password. |
| 2 | Submit. |

**Expected:** Navigation to **`/dashboard`**; header shows **ToDo List** and user avatar/email.

---

### TC-FE-M-06 — Sign in failure

| Step | Action |
| ---- | ------ |
| 1 | Enter a wrong password (or unknown email). |
| 2 | Submit. |

**Expected:** Error message in the form (rose alert); you **stay** on login; no dashboard.

---

### TC-FE-M-07 — Sign up success

| Step | Action |
| ---- | ------ |
| 1 | Switch to **Create your account** (sign-up mode). |
| 2 | Enter new email, password, matching confirm password. |
| 3 | Submit. |

**Expected:** Logged in and taken to **dashboard** (register issues tokens in this app).

---

### TC-FE-M-08 — Sign up: passwords do not match

| Step | Action |
| ---- | ------ |
| 1 | Sign-up mode: enter different password and confirm password. |
| 2 | Submit. |

**Expected:** Client-side message **“Passwords do not match.”**; no API success / no navigation.

---

### TC-FE-M-09 — Sign up: duplicate email

| Step | Action |
| ---- | ------ |
| 1 | Register with an email that already exists. |

**Expected:** Error alert with API message; remain on login screen.

---

### TC-FE-M-10 — Password visibility toggles

| Step | Action |
| ---- | ------ |
| 1 | Enter text in password (and confirm on sign-up). |
| 2 | Use the eye icons to show/hide. |

**Expected:** Field toggles between masked and plain text without losing value.

---

## 3. Dashboard header and sign-out

### TC-FE-M-11 — User menu and sign out

| Step | Action |
| ---- | ------ |
| 1 | On dashboard, click the header control with your email/avatar. |
| 2 | Choose **Sign out** (or equivalent). |

**Expected:** Menu closes; you return to **login** (`/`). Protected routes no longer accessible.

---

### TC-FE-M-12 — Dismiss user menu

| Step | Action |
| ---- | ------ |
| 1 | Open user menu. |
| 2 | Click outside the menu or press **Escape**. |

**Expected:** Menu closes; you remain on dashboard, still signed in.

---

## 4. Task list, loading, and polling

### TC-FE-M-13 — Task list loads

| Step | Action |
| ---- | ------ |
| 1 | Sign in with a user that has zero or more tasks. |

**Expected:** Toolbar and table area render; either rows or an empty state consistent with API total; loading state does not persist indefinitely.

---

### TC-FE-M-14 — List error state

| Step | Action |
| ---- | ------ |
| 1 | Stop the API or break `DATABASE_URL` so list requests fail. |
| 2 | Open or refresh dashboard. |

**Expected:** Amber **load error** banner with a message; UI does not crash.

---

### TC-FE-M-15 — Polling refresh (same user)

| Step | Action |
| ---- | ------ |
| 1 | Open dashboard in **two tabs** (same account). |
| 2 | In tab A, create or edit a task. |
| 3 | Wait up to **~5 seconds** in tab B without refreshing manually. |

**Expected:** Tab B’s list updates to reflect tab A’s change within the polling interval (demo may lag up to ~5s per `Requirement.md`).

---

## 5. Create, edit, delete task (modal)

### TC-FE-M-16 — Create task (minimal)

| Step | Action |
| ---- | ------ |
| 1 | Click **New task**. |
| 2 | Enter a name; leave other fields default or empty as allowed. |
| 3 | Save. |

**Expected:** Modal closes; new task appears in the table after refresh/poll; no error banner.

---

### TC-FE-M-17 — Create task with options

| Step | Action |
| ---- | ------ |
| 1 | **New task**: set description, due date, status, priority, recurring + unit/step if desired. |
| 2 | Optionally select **dependencies** (prerequisite tasks). |
| 3 | Save. |

**Expected:** Task created with chosen fields; dependencies reflected when reopening edit or in API.

---

### TC-FE-M-18 — Edit task

| Step | Action |
| ---- | ------ |
| 1 | Click the **pencil** icon on a row to open the task modal. |
| 2 | Change name or status; save. |

**Expected:** Modal closes; table shows updated values after reload/poll.

---

### TC-FE-M-19 — Delete task

| Step | Action |
| ---- | ------ |
| 1 | Open edit for a task. |
| 2 | Trigger delete; confirm the browser confirm dialog. |

**Expected:** Modal closes; task disappears from list (soft-deleted on server).

---

### TC-FE-M-20 — Modal validation / API error

| Step | Action |
| ---- | ------ |
| 1 | Open create/edit and submit in a way that causes API **400** (e.g. invalid status transition if you can trigger it). |

**Expected:** Error text inside the modal; modal stays open; list unchanged until a valid save.

---

## 6. Inline status and server rules

### TC-FE-M-21 — Change status from table

| Step | Action |
| ---- | ------ |
| 1 | Use the per-row status control where available. |
| 2 | Pick an allowed status. |

**Expected:** Request succeeds for allowed transitions; UI updates. For blocked transitions, expect error feedback per app behavior (toast/message) and status reverts or shows error.

---

### TC-FE-M-22 — Allowed vs disallowed status (dependencies)

| Step | Action |
| ---- | ------ |
| 1 | Create task **B** depending on **A**; leave **A** not completed. |
| 2 | Try to set **B** to **Completed** from the UI. |

**Expected:** Operation fails with a clear error; dependency rules not silently ignored.

---

## 7. Filters, sort, pagination

### TC-FE-M-23 — Filter by status / priority / blocked / due range

| Step | Action |
| ---- | ------ |
| 1 | Use toolbar filters (status, priority, blocked, due from/to). |
| 2 | Apply / change values. |

**Expected:** List and total count match filter; clearing filters restores broader set.

---

### TC-FE-M-24 — Sort

| Step | Action |
| ---- | ------ |
| 1 | Change sort from column headers (desktop) or mobile sort controls. |

**Expected:** Order changes consistently; pagination resets as implemented when filters/sort change.

---

### TC-FE-M-25 — Pagination

| Step | Action |
| ---- | ------ |
| 1 | Create enough tasks to exceed one page (or lower page size). |
| 2 | Move to next page and change page size if control exists. |

**Expected:** Correct slice of tasks; total/meta consistent; no stuck loading.

---

## 8. Bulk status

### TC-FE-M-26 — Bulk apply with mixed eligibility

| Step | Action |
| ---- | ------ |
| 1 | Select multiple tasks including at least one **ineligible** for the chosen bulk target status (e.g. complete a dependent before prerequisites). |
| 2 | Choose target status and run bulk apply. |

**Expected:** API returns per-task results; eligible tasks update; failures do not corrupt the whole batch; list refreshes to match server.

---

### TC-FE-M-27 — Inline status options vs server rules

| Step | Action |
| ---- | ------ |
| 1 | Open the **status** dropdown on a row that has dependency constraints (e.g. dependent task with incomplete prerequisites). |
| 2 | Inspect which statuses are selectable vs greyed/disabled options. |

**Expected:** Only statuses in `allowed_next_statuses` are selectable; blocked options appear disabled with a tooltip/title explaining the denial when provided. This matches the API, not ad hoc UI rules.

**Note:** Row **checkboxes** for bulk apply are not filtered by the bulk target in the current UI; ineligible tasks may still be selected and will **fail on the server** when bulk runs (see TC-FE-M-26). Product requirements may later restrict selection by target status.

---

## 9. Regression quick pass

### TC-FE-M-28 — Smoke after deploy

| Step | Action |
| ---- | ------ |
| 1 | Login → create task → filter → logout → login again. |

**Expected:** All steps succeed with no console errors that indicate broken routing or auth.

---

## Traceability

| Area | Cases |
| ---- | ----- |
| Routing / auth shell | TC-FE-M-01 – M-04, M-28 |
| Login / register | TC-FE-M-05 – M-10 |
| Header / logout | TC-FE-M-11 – M-12 |
| List / polling | TC-FE-M-13 – M-15 |
| CRUD modal | TC-FE-M-16 – M-20 |
| Status / dependencies | TC-FE-M-21 – M-22 |
| Filters / sort / page | TC-FE-M-23 – M-25 |
| Bulk | TC-FE-M-26 – M-27 |

For backend automated tests, see `backend/test/` (Vitest unit tests).
