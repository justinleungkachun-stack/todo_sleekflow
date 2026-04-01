import { AlertTriangle, ClipboardList, Plus } from 'lucide-react'
import { DashboardHeader } from '../components/layout/DashboardHeader'
import { TaskFormModal } from '../components/tasks/TaskFormModal'
import { TaskListToolbar } from '../components/tasks/TaskListToolbar'
import { TaskPagination } from '../components/tasks/TaskPagination'
import { TaskTable } from '../components/tasks/TaskTable'
import { useDashboardTasks } from '../hooks/use-dashboard-tasks'

export function DashboardPage() {
  const d = useDashboardTasks()

  return (
    <div className="min-h-dvh bg-gradient-to-br from-sky-50 via-indigo-50/80 to-violet-100/90">
      <DashboardHeader />

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="mb-6 flex flex-col gap-4 border-b border-indigo-100/90 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <nav className="flex flex-wrap gap-1" aria-label="Sections">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-lg border border-indigo-200/80 bg-white px-4 py-2 text-sm font-bold text-indigo-700 shadow-sm shadow-indigo-900/5 ring-2 ring-indigo-400/20"
            >
              <ClipboardList className="size-4 text-sky-600" aria-hidden strokeWidth={2.5} />
              Tasks
            </button>
          </nav>
          <button
            type="button"
            onClick={d.openCreate}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-500 to-indigo-700 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-900/20 transition hover:brightness-[1.03] active:scale-[0.98]"
          >
            New task
            <Plus className="size-5 shrink-0" aria-hidden strokeWidth={2.5} />
          </button>
        </div>

        {d.loadError && (
          <p className="mb-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-950">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden strokeWidth={2} />
            {d.loadError}
          </p>
        )}

        <div className="mb-6">
          <TaskListToolbar
            sortSpecs={d.sortSpecs}
            onMobileSortField={d.onMobileSortField}
            onMobileSortOrder={d.onMobileSortOrder}
            filterStatus={d.filterStatus}
            onFilterStatus={d.setFilterStatus}
            filterPriority={d.filterPriority}
            onFilterPriority={d.setFilterPriority}
            filterBlocked={d.filterBlocked}
            onFilterBlocked={d.setFilterBlocked}
            dueFrom={d.dueFrom}
            dueTo={d.dueTo}
            onDueFrom={d.setDueFrom}
            onDueTo={d.setDueTo}
            onClearFilters={d.clearFilters}
            selectedCount={d.selectedIds.size}
            bulkTargetStatus={d.bulkTargetStatus}
            onBulkTargetChange={d.setBulkTargetStatus}
            onBulkApply={d.handleBulkApply}
            bulkApplying={d.bulkApplying}
          />
        </div>

        <TaskTable
          tasks={d.tasks}
          loading={d.loading}
          filtersActive={d.filtersActive}
          onEdit={d.openEdit}
          onStatusChange={d.handleStatusChange}
          selectedIds={d.selectedIds}
          onToggleSelected={d.toggleSelected}
          onToggleSelectAll={d.toggleSelectAll}
          sortSpecs={d.sortSpecs}
          onHeaderSortClick={d.handleHeaderSortClick}
        />

        <TaskPagination
          pageSize={d.pageSize}
          offset={d.offset}
          metaTotal={d.metaTotal}
          tasksOnPage={d.tasks.length}
          onPageSizeChange={d.handlePageSizeChange}
          onOffsetChange={d.setOffset}
          loading={d.loading}
        />
      </div>

      <TaskFormModal
        open={d.modalOpen}
        onClose={d.closeModal}
        task={d.editing}
        otherTasks={d.otherTasksForModal}
        onSaved={() => void d.load()}
      />
    </div>
  )
}
