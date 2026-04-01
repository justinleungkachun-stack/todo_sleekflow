import { useCallback, useEffect, useMemo, useState } from 'react'
import type { MouseEvent } from 'react'
import * as tasksApi from '../api/tasks'
import type {
  Task,
  TaskListSortField,
  TaskPageSize,
  TaskPriority,
  TaskSortSpec,
  TaskStatus,
} from '../types/models'

const POLL_MS = 5000

export function useDashboardTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Task | null>(null)

  const [sortSpecs, setSortSpecs] = useState<TaskSortSpec[]>([{ field: 'created_at', order: 'desc' }])
  const [filterStatus, setFilterStatus] = useState<TaskStatus | ''>('')
  const [filterPriority, setFilterPriority] = useState<TaskPriority | ''>('')
  const [filterBlocked, setFilterBlocked] = useState<'any' | 'yes' | 'no'>('any')
  const [dueFrom, setDueFrom] = useState('')
  const [dueTo, setDueTo] = useState('')
  const [metaTotal, setMetaTotal] = useState(0)

  const [pageSize, setPageSize] = useState<TaskPageSize>(10)
  const [offset, setOffset] = useState(0)

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [bulkTargetStatus, setBulkTargetStatus] = useState<TaskStatus>('NOT_STARTED')
  const [bulkApplying, setBulkApplying] = useState(false)

  const orderby = useMemo(
    () => sortSpecs.map((s) => `${s.field}:${s.order}`).join(','),
    [sortSpecs],
  )

  const listQuery = useMemo((): tasksApi.ListTasksQuery => {
    const q: tasksApi.ListTasksQuery = { orderby, limit: pageSize, offset }
    if (filterStatus) q.status = filterStatus
    if (filterPriority) q.priority = filterPriority
    if (filterBlocked === 'yes') q.blocked = true
    if (filterBlocked === 'no') q.blocked = false
    if (dueFrom) q.due_from = `${dueFrom}T00:00:00.000Z`
    if (dueTo) q.due_to = `${dueTo}T23:59:59.999Z`
    return q
  }, [orderby, pageSize, offset, filterStatus, filterPriority, filterBlocked, dueFrom, dueTo])

  const load = useCallback(async () => {
    try {
      const params = tasksApi.listTasksQueryToParams(listQuery)
      const res = await tasksApi.listTasks(params)
      setTasks(res.data)
      setMetaTotal(res.meta.total)
      setLoadError(null)
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }, [listQuery])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    const id = window.setInterval(() => void load(), POLL_MS)
    return () => window.clearInterval(id)
  }, [load])

  useEffect(() => {
    setSelectedIds(new Set())
    setOffset(0)
  }, [orderby, filterStatus, filterPriority, filterBlocked, dueFrom, dueTo])

  useEffect(() => {
    setSelectedIds(new Set())
  }, [offset])

  useEffect(() => {
    if (metaTotal === 0) {
      if (offset !== 0) setOffset(0)
      return
    }
    const maxOffset = Math.floor((metaTotal - 1) / pageSize) * pageSize
    if (offset > maxOffset) setOffset(maxOffset)
  }, [metaTotal, pageSize, offset])

  const filtersActive =
    filterStatus !== '' ||
    filterPriority !== '' ||
    filterBlocked !== 'any' ||
    dueFrom !== '' ||
    dueTo !== ''

  const openCreate = useCallback(() => {
    setEditing(null)
    setModalOpen(true)
  }, [])

  const openEdit = useCallback((task: Task) => {
    setEditing(task)
    setModalOpen(true)
  }, [])

  const closeModal = useCallback(() => {
    setModalOpen(false)
    setEditing(null)
  }, [])

  const handleStatusChange = useCallback(
    async (taskId: string, status: Task['status']) => {
      try {
        await tasksApi.updateTask(taskId, { status })
        await load()
      } catch (e) {
        alert(e instanceof Error ? e.message : 'Could not update status')
        await load()
      }
    },
    [load],
  )

  const toggleSelected = useCallback((taskId: string, selected: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (selected) next.add(taskId)
      else next.delete(taskId)
      return next
    })
  }, [])

  const toggleSelectAll = useCallback((selected: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (!selected) {
        for (const t of tasks) next.delete(t.id)
        return next
      }
      for (const t of tasks) next.add(t.id)
      return next
    })
  }, [tasks])

  const clearFilters = useCallback(() => {
    setFilterStatus('')
    setFilterPriority('')
    setFilterBlocked('any')
    setDueFrom('')
    setDueTo('')
  }, [])

  const handleHeaderSortClick = useCallback((field: TaskListSortField, e: MouseEvent<HTMLButtonElement>) => {
    const shift = e.shiftKey
    setSortSpecs((prev) => {
      if (!shift) {
        if (prev.length === 1 && prev[0]?.field === field) {
          return [{ field, order: prev[0].order === 'asc' ? 'desc' : 'asc' }]
        }
        return [{ field, order: 'desc' }]
      }
      const idx = prev.findIndex((s) => s.field === field)
      if (idx >= 0) {
        const next = [...prev]
        const cur = next[idx]!
        next[idx] = { field, order: cur.order === 'asc' ? 'desc' : 'asc' }
        return next
      }
      if (prev.length >= 5) return prev
      return [...prev, { field, order: 'desc' }]
    })
  }, [])

  const onMobileSortField = useCallback((field: TaskListSortField) => {
    setSortSpecs((p) => [{ field, order: p[0]?.order ?? 'desc' }])
  }, [])

  const onMobileSortOrder = useCallback((order: 'asc' | 'desc') => {
    setSortSpecs((p) => [{ field: p[0]?.field ?? 'created_at', order }])
  }, [])

  const handlePageSizeChange = useCallback((size: TaskPageSize) => {
    setPageSize(size)
    setOffset(0)
  }, [])

  const handleBulkApply = useCallback(async () => {
    const ids = [...selectedIds]
    if (ids.length === 0) return
    setBulkApplying(true)
    try {
      const res = await tasksApi.bulkSetStatus({
        target_status: bulkTargetStatus,
        task_ids: ids,
      })
      const failed = res.results.filter((r) => !r.success)
      if (failed.length > 0) {
        const msg = failed.map((f) => f.message ?? f.error ?? 'Failed').join('; ')
        alert(`${failed.length} of ${ids.length} could not be updated: ${msg}`)
      }
      setSelectedIds(new Set())
      await load()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Bulk update failed')
      await load()
    } finally {
      setBulkApplying(false)
    }
  }, [selectedIds, bulkTargetStatus, load])

  const otherTasksForModal = useMemo(
    () => tasks.filter((t) => !editing || t.id !== editing.id),
    [tasks, editing],
  )

  return {
    tasks,
    loading,
    loadError,
    modalOpen,
    editing,
    sortSpecs,
    filterStatus,
    setFilterStatus,
    filterPriority,
    setFilterPriority,
    filterBlocked,
    setFilterBlocked,
    dueFrom,
    setDueFrom,
    dueTo,
    setDueTo,
    metaTotal,
    pageSize,
    offset,
    setOffset,
    selectedIds,
    bulkTargetStatus,
    setBulkTargetStatus,
    bulkApplying,
    filtersActive,
    load,
    openCreate,
    openEdit,
    closeModal,
    handleStatusChange,
    toggleSelected,
    toggleSelectAll,
    clearFilters,
    handleHeaderSortClick,
    onMobileSortField,
    onMobileSortOrder,
    handlePageSizeChange,
    handleBulkApply,
    otherTasksForModal,
  }
}
