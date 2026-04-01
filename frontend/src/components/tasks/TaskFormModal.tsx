import { X } from 'lucide-react'
import { useEffect, useState } from 'react'
import * as tasksApi from '../../api/tasks'
import {
  RECURRENCE_UNITS,
  TASK_PRIORITIES,
  TASK_STATUSES,
  labelPriority,
  labelStatus,
  statusSelectClassName,
} from '../../constants/task-options'
import { fromDatetimeLocalToIso, toDatetimeLocalValue } from '../../lib/datetime'
import type { Task } from '../../types/models'
import { emptyTaskForm, fieldClass, selectFieldClass, type TaskFormState } from './task-form-field-styles'

type Props = {
  open: boolean
  onClose: () => void
  task: Task | null
  otherTasks: Task[]
  onSaved: () => void
}

export function TaskFormModal({ open, onClose, task, otherTasks, onSaved }: Props) {
  const [form, setForm] = useState<TaskFormState>(emptyTaskForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setError(null)
    if (task) {
      setForm({
        name: task.name,
        description: task.description ?? '',
        dueLocal: toDatetimeLocalValue(task.due_date),
        status: task.status,
        priority: task.priority,
        isRecurring: task.is_recurring,
        recurrenceUnit: task.recurrence_unit ?? 'DAY',
        recurrenceStep: task.recurrence_step ?? 1,
        dependsOn: [...task.depends_on_task_ids],
      })
    } else {
      setForm(emptyTaskForm())
    }
  }, [open, task])

  if (!open) return null

  const toggleDep = (id: string) => {
    setForm((f) => ({
      ...f,
      dependsOn: f.dependsOn.includes(id)
        ? f.dependsOn.filter((x) => x !== id)
        : [...f.dependsOn, id],
    }))
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const due = fromDatetimeLocalToIso(form.dueLocal)
      if (task) {
        await tasksApi.updateTask(task.id, {
          name: form.name,
          description: form.description || null,
          due_date: due,
          status: form.status,
          priority: form.priority,
          is_recurring: form.isRecurring,
          recurrence_unit: form.isRecurring ? form.recurrenceUnit : null,
          recurrence_step: form.isRecurring ? form.recurrenceStep : null,
          depends_on_task_ids: form.dependsOn,
        })
      } else {
        await tasksApi.createTask({
          name: form.name,
          description: form.description || null,
          due_date: due,
          status: form.status,
          priority: form.priority,
          is_recurring: form.isRecurring,
          recurrence_unit: form.isRecurring ? form.recurrenceUnit : null,
          recurrence_step: form.isRecurring ? form.recurrenceStep : null,
          depends_on_task_ids: form.dependsOn,
        })
      }
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!task || !confirm('Delete this task?')) return
    setSaving(true)
    setError(null)
    try {
      await tasksApi.deleteTask(task.id)
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-indigo-950/45 p-4 backdrop-blur-sm">
      <div
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-lg border border-indigo-100/90 bg-white p-6 shadow-2xl shadow-indigo-900/15 ring-1 ring-indigo-100/60"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="task-modal-title" className="text-lg font-bold text-slate-800">
            {task ? 'Edit task' : 'New task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-indigo-400 transition hover:bg-indigo-50 hover:text-indigo-700"
            aria-label="Close"
          >
            <X className="size-5" aria-hidden strokeWidth={2} />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          {error && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-800" role="alert">
              {error}
            </p>
          )}

          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-800">Name</label>
            <input
              required
              maxLength={500}
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className={fieldClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-800">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={3}
              className={fieldClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-800">Due date</label>
            <input
              type="datetime-local"
              value={form.dueLocal}
              onChange={(e) => setForm((f) => ({ ...f, dueLocal: e.target.value }))}
              className={fieldClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-800">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as TaskFormState['status'] }))}
                className={statusSelectClassName(form.status, { wide: true })}
              >
                {TASK_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {labelStatus(s)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-800">Priority</label>
              <select
                value={form.priority}
                onChange={(e) =>
                  setForm((f) => ({ ...f, priority: e.target.value as TaskFormState['priority'] }))
                }
                className={selectFieldClass}
              >
                {TASK_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {labelPriority(p)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="recurring"
              type="checkbox"
              checked={form.isRecurring}
              onChange={(e) => setForm((f) => ({ ...f, isRecurring: e.target.checked }))}
              className="h-4 w-4 rounded-lg border-indigo-300 text-indigo-600 focus:ring-indigo-400"
            />
            <label htmlFor="recurring" className="text-sm font-semibold text-slate-800">
              Recurring task
            </label>
          </div>

          {form.isRecurring && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-800">Unit</label>
                <select
                  value={form.recurrenceUnit}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      recurrenceUnit: e.target.value as TaskFormState['recurrenceUnit'],
                    }))
                  }
                  className={selectFieldClass}
                >
                  {RECURRENCE_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-800">Step</label>
                <input
                  type="number"
                  min={1}
                  value={form.recurrenceStep}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, recurrenceStep: Number(e.target.value) || 1 }))
                  }
                  className={fieldClass}
                />
              </div>
            </div>
          )}

          <div>
            <span className="mb-2 block text-sm font-semibold text-slate-800">Depends on</span>
            <div className="max-h-32 space-y-1 overflow-y-auto rounded-lg border border-indigo-100 bg-indigo-50/30 p-2">
              {otherTasks.length === 0 ? (
                <p className="text-xs font-medium text-indigo-400">No other tasks</p>
              ) : (
                otherTasks.map((t) => (
                  <label key={t.id} className="flex items-center gap-2 text-sm font-medium text-indigo-900">
                    <input
                      type="checkbox"
                      checked={form.dependsOn.includes(t.id)}
                      onChange={() => toggleDep(t.id)}
                      className="h-4 w-4 rounded-lg border-indigo-300 text-indigo-600 focus:ring-indigo-400"
                    />
                    <span className="truncate">{t.name}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-gradient-to-r from-indigo-500 to-indigo-700 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-900/20 transition hover:brightness-[1.03] disabled:opacity-50"
            >
              {saving ? 'Saving…' : task ? 'Save changes' : 'Create task'}
            </button>
            {task && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={saving}
                className="rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                Delete
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-indigo-100 bg-white px-4 py-2.5 text-sm font-bold text-indigo-800 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50/80"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
