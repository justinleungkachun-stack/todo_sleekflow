import { TASK_STATUSES, labelStatus, statusSelectClassName } from '../../constants/task-options'
import type { TaskStatus } from '../../types/models'

type Props = {
  value: TaskStatus
  allowed: TaskStatus[]
  denials: Partial<Record<TaskStatus, { code: string; message: string }>>
  onChange: (next: TaskStatus) => void
  disabled?: boolean
}

export function StatusSelect({ value, allowed, denials, onChange, disabled }: Props) {
  const allowedSet = new Set(allowed)
  return (
    <select
      value={value}
      disabled={disabled}
      title={
        disabled
          ? 'Status cannot be changed'
          : 'Statuses not listed as available are blocked by dependency rules'
      }
      onChange={(e) => onChange(e.target.value as TaskStatus)}
      className={statusSelectClassName(value, { disabled: !!disabled })}
    >
      {TASK_STATUSES.map((s) => {
        const ok = allowedSet.has(s)
        return (
          <option
            key={s}
            value={s}
            disabled={!ok}
            title={!ok ? denials[s]?.message ?? 'Not allowed' : undefined}
            className={!ok ? 'text-slate-400' : undefined}
          >
            {labelStatus(s)}
          </option>
        )
      })}
    </select>
  )
}
