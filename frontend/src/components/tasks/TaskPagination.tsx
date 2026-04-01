import { ChevronLeft, ChevronRight, Rows3 } from 'lucide-react'
import { nativeSelectChevronClasses } from '../../constants/task-options'
import { TASK_PAGE_SIZES, type TaskPageSize } from '../../types/models'

type Props = {
  pageSize: TaskPageSize
  offset: number
  metaTotal: number
  tasksOnPage: number
  onPageSizeChange: (size: TaskPageSize) => void
  onOffsetChange: (offset: number) => void
  loading?: boolean
}

const control =
  'rounded-lg border border-indigo-100 bg-white py-1.5 text-sm font-semibold text-slate-800 shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/25 disabled:opacity-45 ' +
  nativeSelectChevronClasses

export function TaskPagination({
  pageSize,
  offset,
  metaTotal,
  tasksOnPage,
  onPageSizeChange,
  onOffsetChange,
  loading = false,
}: Props) {
  const totalPages = metaTotal === 0 ? 1 : Math.ceil(metaTotal / pageSize)
  const currentPage = metaTotal === 0 ? 1 : Math.floor(offset / pageSize) + 1
  const rangeStart = metaTotal === 0 ? 0 : offset + 1
  const rangeEnd = metaTotal === 0 ? 0 : offset + tasksOnPage

  const maxOffset = metaTotal === 0 ? 0 : Math.floor((metaTotal - 1) / pageSize) * pageSize
  const canPrev = offset > 0 && !loading
  const canNext = offset + pageSize < metaTotal && !loading

  const pageOptions = Array.from({ length: totalPages }, (_, i) => i + 1)

  return (
    <div className="mt-4 flex flex-col gap-3 rounded-lg border border-indigo-100/90 bg-white/95 px-4 py-3 shadow-md shadow-indigo-900/5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <label className="flex items-center gap-2 text-sm font-semibold text-indigo-900/80">
        <Rows3 className="size-4 text-sky-600" aria-hidden strokeWidth={2} />
        <span className="whitespace-nowrap">Rows per page</span>
        <select
          value={pageSize}
          disabled={loading}
          onChange={(e) => onPageSizeChange(Number(e.target.value) as TaskPageSize)}
          className={control}
        >
          {TASK_PAGE_SIZES.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>

      <p className="text-sm font-semibold text-indigo-800/80 sm:order-3 sm:ml-auto">
        {metaTotal === 0 ? (
          '0 tasks'
        ) : (
          <>
            <span className="text-violet-600">{rangeStart}</span>
            <span className="text-indigo-400">–</span>
            <span className="text-violet-600">{rangeEnd}</span>
            <span className="text-indigo-500"> of </span>
            <span className="text-slate-800">{metaTotal}</span>
          </>
        )}
      </p>

      <div className="flex flex-wrap items-center gap-2 sm:order-2">
        <label className="flex items-center gap-2 text-sm font-semibold text-indigo-900/80">
          <span className="whitespace-nowrap">Page</span>
          <select
            value={currentPage}
            disabled={loading || metaTotal === 0}
            onChange={(e) => {
              const page = Number(e.target.value)
              onOffsetChange((page - 1) * pageSize)
            }}
            className={`${control} min-w-[4.5rem]`}
            aria-label="Go to page"
          >
            {pageOptions.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <span className="text-indigo-400">of {totalPages}</span>
        </label>
        <div className="flex gap-1">
          <button
            type="button"
            disabled={!canPrev}
            onClick={() => onOffsetChange(Math.max(0, offset - pageSize))}
            className="inline-flex items-center gap-1 rounded-lg border border-indigo-100 bg-white px-3 py-1.5 text-sm font-bold text-indigo-800 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="size-4" aria-hidden strokeWidth={2.5} />
            Previous
          </button>
          <button
            type="button"
            disabled={!canNext}
            onClick={() => onOffsetChange(Math.min(maxOffset, offset + pageSize))}
            className="inline-flex items-center gap-1 rounded-lg border border-indigo-100 bg-white px-3 py-1.5 text-sm font-bold text-indigo-800 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight className="size-4" aria-hidden strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </div>
  )
}
