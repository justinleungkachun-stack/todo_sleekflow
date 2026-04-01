import { Filter, FilterX, ListChecks } from 'lucide-react'
import {
  labelPriority,
  labelStatus,
  nativeSelectChevronClasses,
  statusSelectClassName,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from '../../constants/task-options'
import type { TaskListSortField, TaskPriority, TaskSortSpec, TaskStatus } from '../../types/models'

const SORT_OPTIONS: { value: TaskListSortField; label: string }[] = [
  { value: 'created_at', label: 'Created' },
  { value: 'due_date', label: 'Due date' },
  { value: 'priority', label: 'Priority' },
  { value: 'status', label: 'Status' },
  { value: 'name', label: 'Name' },
]

type Props = {
  sortSpecs: TaskSortSpec[]
  onMobileSortField: (field: TaskListSortField) => void
  onMobileSortOrder: (order: 'asc' | 'desc') => void
  filterStatus: TaskStatus | ''
  onFilterStatus: (v: TaskStatus | '') => void
  filterPriority: TaskPriority | ''
  onFilterPriority: (v: TaskPriority | '') => void
  filterBlocked: 'any' | 'yes' | 'no'
  onFilterBlocked: (v: 'any' | 'yes' | 'no') => void
  dueFrom: string
  dueTo: string
  onDueFrom: (v: string) => void
  onDueTo: (v: string) => void
  onClearFilters: () => void
  selectedCount: number
  bulkTargetStatus: TaskStatus
  onBulkTargetChange: (v: TaskStatus) => void
  onBulkApply: () => void
  bulkApplying: boolean
}

export function TaskListToolbar({
  sortSpecs,
  onMobileSortField,
  onMobileSortOrder,
  filterStatus,
  onFilterStatus,
  filterPriority,
  onFilterPriority,
  filterBlocked,
  onFilterBlocked,
  dueFrom,
  dueTo,
  onDueFrom,
  onDueTo,
  onClearFilters,
  selectedCount,
  bulkTargetStatus,
  onBulkTargetChange,
  onBulkApply,
  bulkApplying,
}: Props) {
  const hasFilters =
    filterStatus !== '' ||
    filterPriority !== '' ||
    filterBlocked !== 'any' ||
    dueFrom !== '' ||
    dueTo !== ''

  const filterControl =
    'rounded-lg border border-indigo-100 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/25'

  const filterSelectClass =
    'rounded-lg border border-indigo-100 bg-white py-2 text-sm font-medium text-slate-800 shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/25 ' +
    nativeSelectChevronClasses

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-lg border border-indigo-100/90 bg-white/95 p-4 shadow-md shadow-indigo-900/5">
        <div className="flex items-center gap-2 text-sm font-bold text-indigo-900">
          <Filter className="size-4 text-sky-600" aria-hidden strokeWidth={2.5} />
          Filters
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex min-w-[140px] flex-col gap-1 text-xs font-semibold text-indigo-800/80">
            Status
            <select
              value={filterStatus}
              onChange={(e) => onFilterStatus((e.target.value || '') as TaskStatus | '')}
              className={filterSelectClass}
            >
              <option value="">Any</option>
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {labelStatus(s)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex min-w-[120px] flex-col gap-1 text-xs font-semibold text-indigo-800/80">
            Priority
            <select
              value={filterPriority}
              onChange={(e) => onFilterPriority((e.target.value || '') as TaskPriority | '')}
              className={filterSelectClass}
            >
              <option value="">Any</option>
              {TASK_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {labelPriority(p)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex min-w-[140px] flex-col gap-1 text-xs font-semibold text-indigo-800/80">
            Blocked
            <select
              value={filterBlocked}
              onChange={(e) => onFilterBlocked(e.target.value as 'any' | 'yes' | 'no')}
              className={filterSelectClass}
            >
              <option value="any">Any</option>
              <option value="yes">Blocked only</option>
              <option value="no">Not blocked</option>
            </select>
          </label>
          <label className="flex min-w-[140px] flex-col gap-1 text-xs font-semibold text-indigo-800/80">
            Due from
            <input
              type="date"
              value={dueFrom}
              onChange={(e) => onDueFrom(e.target.value)}
              className={filterControl}
            />
          </label>
          <label className="flex min-w-[140px] flex-col gap-1 text-xs font-semibold text-indigo-800/80">
            Due to
            <input
              type="date"
              value={dueTo}
              onChange={(e) => onDueTo(e.target.value)}
              className={filterControl}
            />
          </label>
          <div className="flex flex-wrap gap-3 lg:hidden">
            <label className="flex min-w-[140px] flex-col gap-1 text-xs font-semibold text-indigo-800/80">
              Sort by
              <select
                value={sortSpecs[0]?.field ?? 'created_at'}
                onChange={(e) => onMobileSortField(e.target.value as TaskListSortField)}
                className={filterSelectClass}
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex min-w-[120px] flex-col gap-1 text-xs font-semibold text-indigo-800/80">
              Order
              <select
                value={sortSpecs[0]?.order ?? 'desc'}
                onChange={(e) => onMobileSortOrder(e.target.value as 'asc' | 'desc')}
                className={filterSelectClass}
              >
                <option value="desc">Newest / high first</option>
                <option value="asc">Oldest / low first</option>
              </select>
            </label>
          </div>
          {hasFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-sm font-bold text-violet-900 transition hover:bg-violet-100"
            >
              <FilterX className="size-4 shrink-0" aria-hidden strokeWidth={2} />
              Clear filters
            </button>
          )}
        </div>
      </div>

      {selectedCount > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-indigo-200/90 bg-gradient-to-r from-indigo-50/95 to-violet-50/90 px-4 py-3 shadow-sm shadow-indigo-900/5">
          <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-800">
            <ListChecks className="size-4 text-indigo-600" aria-hidden strokeWidth={2.5} />
            {selectedCount} selected
          </span>
          <label className="flex flex-wrap items-center gap-2 text-sm font-semibold text-indigo-900">
            <span className="whitespace-nowrap">Set status to</span>
            <select
              value={bulkTargetStatus}
              onChange={(e) => onBulkTargetChange(e.target.value as TaskStatus)}
              disabled={bulkApplying}
              className={`${statusSelectClassName(bulkTargetStatus, { disabled: bulkApplying, wide: true })} min-w-[168px]`}
            >
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {labelStatus(s)}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            disabled={bulkApplying}
            onClick={() => void onBulkApply()}
            className="rounded-lg bg-gradient-to-r from-indigo-500 to-indigo-700 px-4 py-2 text-sm font-bold text-white shadow-md shadow-indigo-900/20 transition hover:brightness-[1.03] disabled:opacity-50"
          >
            {bulkApplying ? 'Applying…' : 'Apply to selected'}
          </button>
        </div>
      )}
    </div>
  )
}
