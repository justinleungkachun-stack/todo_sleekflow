import type { RecurrenceUnit, TaskPriority, TaskStatus } from '../types/models'

export const TASK_STATUSES: TaskStatus[] = [
  'NOT_STARTED',
  'IN_PROGRESS',
  'COMPLETED',
  'ARCHIVED',
]

export const TASK_PRIORITIES: TaskPriority[] = ['LOW', 'MEDIUM', 'HIGH']

export const RECURRENCE_UNITS: RecurrenceUnit[] = ['DAY', 'WEEK', 'MONTH']

export function labelStatus(s: TaskStatus): string {
  return s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

export function labelPriority(p: TaskPriority): string {
  return p.charAt(0) + p.slice(1).toLowerCase()
}

/**
 * Priority pills — slate / orange / rose so they read separately from status
 * (status uses amber, sky, emerald, violet).
 */
export function priorityBadgeClassName(p: TaskPriority): string {
  const base = 'inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset'
  switch (p) {
    case 'LOW':
      return `${base} bg-slate-200/90 text-slate-800 ring-slate-400/50`
    case 'MEDIUM':
      return `${base} bg-orange-100 text-orange-950 ring-orange-300/80`
    case 'HIGH':
      return `${base} bg-rose-100 text-rose-950 ring-rose-300/75`
  }
}

type StatusSelectOpts = { disabled?: boolean; wide?: boolean }

/**
 * OS select arrows ignore extra padding; hide them and draw an inset chevron so
 * there is real space between the glyph and the right border.
 */
export const nativeSelectChevronClasses =
  "cursor-pointer appearance-none bg-[length:1rem] bg-[position:right_10px_center] bg-no-repeat pl-3 pr-9 bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2357534e%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] disabled:cursor-not-allowed"

/** Tinted select shell for the current task status. */
export function statusSelectClassName(value: TaskStatus, opts?: StatusSelectOpts): string {
  const { disabled = false, wide = false } = opts ?? {}
  const w = wide ? 'w-full ' : 'w-full max-w-[212px] '
  const base =
    w +
    nativeSelectChevronClasses +
    ' rounded-lg border py-2 text-sm font-semibold shadow-sm transition focus:outline-none focus:ring-2 focus:ring-indigo-400/35 focus:ring-offset-0 '
  const dis = disabled ? 'cursor-not-allowed opacity-55 ' : ''
  switch (value) {
    case 'NOT_STARTED':
      return base + dis + 'border-amber-300/90 bg-amber-50 text-amber-950'
    case 'IN_PROGRESS':
      return base + dis + 'border-sky-400/80 bg-sky-50 text-sky-950'
    case 'COMPLETED':
      return base + dis + 'border-emerald-400/80 bg-emerald-50 text-emerald-950'
    case 'ARCHIVED':
      return base + dis + 'border-violet-400/80 bg-violet-50 text-violet-950'
  }
}

/** Solid left strip on task cards (status); pairs with a slim card radius + overflow-hidden. */
export function statusCardLeftAccentClassName(status: TaskStatus): string {
  switch (status) {
    case 'NOT_STARTED':
      return 'bg-amber-500'
    case 'IN_PROGRESS':
      return 'bg-sky-500'
    case 'COMPLETED':
      return 'bg-emerald-500'
    case 'ARCHIVED':
      return 'bg-violet-500'
  }
}
