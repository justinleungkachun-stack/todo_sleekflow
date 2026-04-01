import { ListTodo, Loader2, Pencil, SearchX } from 'lucide-react'
import type { MouseEvent } from 'react'
import {
  labelPriority,
  priorityBadgeClassName,
  statusCardLeftAccentClassName,
} from '../../constants/task-options'
import { formatShortDate } from '../../lib/format'
import type { Task, TaskListSortField, TaskSortSpec } from '../../types/models'
import { SortHeaderCell } from './SortHeaderCell'
import { StatusSelect } from './StatusSelect'

/** Checkbox, task, due, created, priority, status, edit (icon) */
const DESKTOP_GRID_COLS =
  'grid-cols-[auto_minmax(0,1fr)_96px_96px_112px_minmax(0,200px)_48px]'

const HEADER_ROW = `hidden ${DESKTOP_GRID_COLS} gap-4 px-4 lg:grid lg:items-center`

const ROW_BODY = `flex flex-col gap-3 lg:grid ${DESKTOP_GRID_COLS} lg:items-center lg:gap-4`

type Props = {
  tasks: Task[]
  loading: boolean
  onEdit: (task: Task) => void
  onStatusChange: (taskId: string, status: Task['status']) => Promise<void>
  selectedIds: Set<string>
  onToggleSelected: (taskId: string, selected: boolean) => void
  onToggleSelectAll: (selected: boolean) => void
  /** When true and the list is empty, show a filters message instead of “create a task”. */
  filtersActive?: boolean
  sortSpecs: TaskSortSpec[]
  onHeaderSortClick: (field: TaskListSortField, e: MouseEvent<HTMLButtonElement>) => void
}

function sortMeta(specs: TaskSortSpec[], field: TaskListSortField): { sortIndex: number; order: 'asc' | 'desc' | null } {
  const sortIndex = specs.findIndex((s) => s.field === field)
  if (sortIndex < 0) return { sortIndex: -1, order: null }
  return { sortIndex, order: specs[sortIndex]!.order }
}

export function TaskTable({
  tasks,
  loading,
  onEdit,
  onStatusChange,
  selectedIds,
  onToggleSelected,
  onToggleSelectAll,
  filtersActive = false,
  sortSpecs,
  onHeaderSortClick,
}: Props) {
  const allSelected = tasks.length > 0 && tasks.every((t) => selectedIds.has(t.id))
  const someSelected = tasks.some((t) => selectedIds.has(t.id))
  if (loading && tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-indigo-100 bg-white/90 p-14 text-center shadow-md shadow-indigo-900/5">
        <Loader2 className="size-10 animate-spin text-indigo-500" aria-hidden strokeWidth={2} />
        <p className="font-semibold text-indigo-900">Loading tasks…</p>
      </div>
    )
  }

  if (tasks.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-indigo-200/90 bg-white/90 p-12 text-center shadow-sm shadow-indigo-900/5">
        {filtersActive ? (
          <div className="mx-auto flex max-w-sm flex-col items-center gap-3">
            <SearchX className="size-12 text-violet-400" aria-hidden strokeWidth={1.5} />
            <p className="text-base font-semibold text-slate-800">No matches</p>
            <p className="text-sm text-indigo-900/65">
              Nothing fits these filters. Try changing them or clear filters to see all tasks.
            </p>
          </div>
        ) : (
          <div className="mx-auto flex max-w-sm flex-col items-center gap-3">
            <ListTodo className="size-12 text-sky-500" aria-hidden strokeWidth={1.5} />
            <p className="text-base font-semibold text-slate-800">You&apos;re all caught up</p>
            <p className="text-sm text-indigo-900/65">
              Create your first task with <strong className="text-violet-700">New task</strong> above.
            </p>
          </div>
        )}
      </div>
    )
  }

  const nameMeta = sortMeta(sortSpecs, 'name')
  const dueMeta = sortMeta(sortSpecs, 'due_date')
  const createdMeta = sortMeta(sortSpecs, 'created_at')
  const priorityMeta = sortMeta(sortSpecs, 'priority')
  const statusMeta = sortMeta(sortSpecs, 'status')

  return (
    <div className="space-y-2">
      <div className={`${HEADER_ROW} text-indigo-400`}>
        <span className="flex justify-center">
          <input
            type="checkbox"
            checked={allSelected}
            ref={(el) => {
              if (el) el.indeterminate = someSelected && !allSelected
            }}
            onChange={(e) => onToggleSelectAll(e.target.checked)}
            aria-label="Select all tasks on this page"
            className="h-4 w-4 rounded-lg border-indigo-300 text-indigo-600 focus:ring-indigo-400"
          />
        </span>
        <SortHeaderCell
          label="Task"
          field="name"
          sortIndex={nameMeta.sortIndex}
          order={nameMeta.order}
          onClick={onHeaderSortClick}
        />
        <SortHeaderCell
          label="Due"
          field="due_date"
          sortIndex={dueMeta.sortIndex}
          order={dueMeta.order}
          align="center"
          onClick={onHeaderSortClick}
        />
        <SortHeaderCell
          label="Created"
          field="created_at"
          sortIndex={createdMeta.sortIndex}
          order={createdMeta.order}
          align="center"
          onClick={onHeaderSortClick}
        />
        <SortHeaderCell
          label="Priority"
          field="priority"
          sortIndex={priorityMeta.sortIndex}
          order={priorityMeta.order}
          onClick={onHeaderSortClick}
        />
        <SortHeaderCell
          label="Status"
          field="status"
          sortIndex={statusMeta.sortIndex}
          order={statusMeta.order}
          onClick={onHeaderSortClick}
        />
        <span className="min-w-0" aria-hidden="true" />
      </div>

      {tasks.map((task) => (
        <div
          key={task.id}
          className="group flex overflow-hidden rounded-lg border border-indigo-100/90 bg-white shadow-sm shadow-indigo-900/5 transition hover:border-sky-300/80 hover:bg-sky-50/25 hover:shadow"
        >
          <div
            className={`w-1 shrink-0 self-stretch ${statusCardLeftAccentClassName(task.status)}`}
            aria-hidden
          />
          <div className={`min-w-0 flex-1 p-3 ${ROW_BODY}`}>
            <div className="flex gap-3 lg:contents">
              <div className="flex shrink-0 items-start pt-1 lg:flex lg:items-center lg:justify-center lg:pt-0">
                <input
                  type="checkbox"
                  checked={selectedIds.has(task.id)}
                  onChange={(e) => onToggleSelected(task.id, e.target.checked)}
                  aria-label={`Select ${task.name}`}
                  className="h-4 w-4 rounded-lg border-indigo-300 text-indigo-600 focus:ring-indigo-400"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-slate-800">{task.name}</p>
                {task.description && (
                  <p className="mt-0.5 line-clamp-2 text-sm text-indigo-900/60">{task.description}</p>
                )}
              </div>
            </div>
            <div className="text-sm font-medium text-indigo-900/75 lg:text-center">{formatShortDate(task.due_date)}</div>
            <div className="text-sm font-medium text-indigo-900/75 lg:text-center">{formatShortDate(task.created_at)}</div>
            <div>
              <span className={priorityBadgeClassName(task.priority)}>{labelPriority(task.priority)}</span>
            </div>
            <div className="min-w-0">
              <StatusSelect
                value={task.status}
                allowed={task.allowed_next_statuses}
                denials={task.next_status_denials}
                onChange={(next) => void onStatusChange(task.id, next)}
              />
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onEdit(task)}
                aria-label={`Edit task: ${task.name}`}
                title="Edit task"
                className="inline-flex items-center justify-center rounded-lg border border-indigo-100 bg-white p-2 text-indigo-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/40"
              >
                <Pencil className="size-4 text-violet-500" aria-hidden strokeWidth={2.5} />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
