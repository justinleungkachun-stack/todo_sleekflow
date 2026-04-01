import type {
  BulkStatusResponse,
  Task,
  TaskListResponse,
  TaskListSortField,
  TaskPriority,
  TaskStatus,
} from '../types/models'
import { apiFetch, parseJson, readApiError } from './http'

type CreateTaskBody = {
  name: string
  description?: string | null
  due_date?: string | null
  status?: TaskStatus
  priority?: TaskPriority
  is_recurring?: boolean
  recurrence_unit?: 'DAY' | 'WEEK' | 'MONTH' | null
  recurrence_step?: number | null
  depends_on_task_ids?: string[]
}

type PatchTaskBody = Partial<CreateTaskBody>

export type ListTasksQuery = {
  /** Comma-separated `field:asc|desc`; when set, API uses this instead of sort/order. */
  orderby?: string
  sort?: TaskListSortField
  order?: 'asc' | 'desc'
  limit?: number
  offset?: number
  status?: TaskStatus
  priority?: TaskPriority
  blocked?: boolean
  due_from?: string
  due_to?: string
  include_deleted?: boolean
}

export function listTasksQueryToParams(q: ListTasksQuery): URLSearchParams {
  const p = new URLSearchParams({
    limit: String(q.limit ?? 100),
    offset: String(q.offset ?? 0),
  })
  if (q.orderby) {
    p.set('orderby', q.orderby)
  } else {
    p.set('sort', q.sort ?? 'created_at')
    p.set('order', q.order ?? 'desc')
  }
  if (q.status) p.set('status', q.status)
  if (q.priority) p.set('priority', q.priority)
  if (q.blocked === true) p.set('blocked', 'true')
  if (q.blocked === false) p.set('blocked', 'false')
  if (q.due_from) p.set('due_from', q.due_from)
  if (q.due_to) p.set('due_to', q.due_to)
  if (q.include_deleted) p.set('include_deleted', 'true')
  return p
}

export async function listTasks(params?: URLSearchParams): Promise<TaskListResponse> {
  const q = params?.toString()
  const path = q ? `/api/v1/tasks?${q}` : '/api/v1/tasks'
  const res = await apiFetch(path)
  if (!res.ok) throw new Error(await readApiError(res))
  return parseJson<TaskListResponse>(res)
}

export async function bulkSetStatus(body: {
  target_status: TaskStatus
  task_ids: string[]
}): Promise<BulkStatusResponse> {
  const res = await apiFetch('/api/v1/tasks/bulk/status', {
    method: 'POST',
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(await readApiError(res))
  return parseJson<BulkStatusResponse>(res)
}

export async function createTask(body: CreateTaskBody): Promise<Task> {
  const res = await apiFetch('/api/v1/tasks', {
    method: 'POST',
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(await readApiError(res))
  return parseJson<Task>(res)
}

export async function updateTask(id: string, body: PatchTaskBody): Promise<Task> {
  const res = await apiFetch(`/api/v1/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(await readApiError(res))
  return parseJson<Task>(res)
}

export async function deleteTask(id: string): Promise<void> {
  const res = await apiFetch(`/api/v1/tasks/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error(await readApiError(res))
}
