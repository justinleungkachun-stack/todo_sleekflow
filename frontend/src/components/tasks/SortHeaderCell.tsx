import { ArrowDown, ArrowUp } from 'lucide-react'
import type { MouseEvent } from 'react'
import type { TaskListSortField } from '../../types/models'

type Props = {
  label: string
  field: TaskListSortField
  sortIndex: number
  order: 'asc' | 'desc' | null
  align?: 'start' | 'center' | 'end'
  onClick: (field: TaskListSortField, e: MouseEvent<HTMLButtonElement>) => void
}

export function SortHeaderCell({ label, field, sortIndex, order, align = 'start', onClick }: Props) {
  const active = sortIndex >= 0 && order != null
  const alignClass =
    align === 'center' ? 'justify-center' : align === 'end' ? 'justify-end' : 'justify-start'
  return (
    <span className={`flex ${alignClass}`}>
      <button
        type="button"
        onClick={(e) => onClick(field, e)}
        aria-sort={!active ? 'none' : order === 'asc' ? 'ascending' : 'descending'}
        className={`inline-flex max-w-full items-center gap-1 rounded-lg px-1 py-0.5 text-xs font-bold uppercase tracking-wide transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/40 ${
          active ? 'text-indigo-800' : 'text-indigo-400 hover:bg-sky-50 hover:text-indigo-600'
        }`}
      >
        <span className="truncate">{label}</span>
        {active && sortIndex > 0 && (
          <span className="shrink-0 text-[10px] font-bold text-violet-500" title="Sort priority">
            {sortIndex + 1}
          </span>
        )}
        {active && (
          <span className="shrink-0 text-indigo-600" title={order === 'asc' ? 'Ascending' : 'Descending'}>
            {order === 'asc' ? (
              <ArrowUp className="size-3.5" aria-hidden strokeWidth={2.5} />
            ) : (
              <ArrowDown className="size-3.5" aria-hidden strokeWidth={2.5} />
            )}
          </span>
        )}
      </button>
    </span>
  )
}
