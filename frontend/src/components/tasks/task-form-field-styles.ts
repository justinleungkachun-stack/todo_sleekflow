import { nativeSelectChevronClasses } from '../../constants/task-options'
import type { RecurrenceUnit, TaskPriority, TaskStatus } from '../../types/models'

export const fieldClass =
  'w-full rounded-lg border border-indigo-100 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/25'

export const selectFieldClass =
  'w-full rounded-lg border border-indigo-100 bg-white py-2 text-sm font-medium text-slate-800 shadow-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/25 ' +
  nativeSelectChevronClasses

export type TaskFormState = {
  name: string
  description: string
  dueLocal: string
  status: TaskStatus
  priority: TaskPriority
  isRecurring: boolean
  recurrenceUnit: RecurrenceUnit
  recurrenceStep: number
  dependsOn: string[]
}

export const emptyTaskForm = (): TaskFormState => ({
  name: '',
  description: '',
  dueLocal: '',
  status: 'NOT_STARTED',
  priority: 'MEDIUM',
  isRecurring: false,
  recurrenceUnit: 'DAY',
  recurrenceStep: 1,
  dependsOn: [],
})
