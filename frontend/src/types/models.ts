export type TaskStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'ARCHIVED'
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH'
export type RecurrenceUnit = 'DAY' | 'WEEK' | 'MONTH'

export type NextStatusDenials = Partial<Record<TaskStatus, { code: string; message: string }>>

export type Task = {
  id: string
  user_id: string
  name: string
  description: string | null
  due_date: string | null
  status: TaskStatus
  priority: TaskPriority
  is_recurring: boolean
  recurrence_unit: RecurrenceUnit | null
  recurrence_step: number | null
  deleted_at: string | null
  created_at: string
  updated_at: string
  depends_on_task_ids: string[]
  dependent_task_ids: string[]
  allowed_next_statuses: TaskStatus[]
  next_status_denials: NextStatusDenials
}

export type TaskListResponse = {
  data: Task[]
  meta: { total: number; limit: number; offset: number }
}

export type TaskListSortField = 'due_date' | 'priority' | 'status' | 'name' | 'created_at'

export type TaskSortSpec = { field: TaskListSortField; order: 'asc' | 'desc' }

export const TASK_PAGE_SIZES = [10, 25, 50] as const
export type TaskPageSize = (typeof TASK_PAGE_SIZES)[number]

export type BulkStatusResultRow = {
  task_id: string
  success: boolean
  error?: string
  message?: string
}

export type BulkStatusResponse = { results: BulkStatusResultRow[] }

export type UserPublic = {
  id: string
  email: string
  last_sign_in_at: string | null
  created_at: string
  updated_at: string
}

export type AuthTokens = {
  access_token: string
  refresh_token: string
  expires_in: number
  token_type: string
}

export type AuthResponse = AuthTokens & { user: UserPublic }

export type ApiErrorBody = {
  error: string
  message: string
  details?: unknown
}
