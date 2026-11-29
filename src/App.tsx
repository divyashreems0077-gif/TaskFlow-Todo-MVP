import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { DeleteModal } from './components/DeleteModal';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { StatsStrip } from './components/StatsStrip';
import { TaskFormModal } from './components/TaskFormModal';
import { TaskList } from './components/TaskList';
import { Toast, type ToastMessage } from './components/Toast';
import { Toolbar } from './components/Toolbar';
import {
  createTaskApi,
  deleteTaskApi,
  fetchTasks,
  updateTaskApi,
} from './services/taskApi';
import type {
  CreateTaskPayload,
  PriorityFilter,
  SortOption,
  StatusFilter,
  Task,
  TaskCounts,
  TaskPriority,
  UpdateTaskPayload,
} from './types/task';

const PRIORITY_RANK: Record<TaskPriority, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [counts, setCounts] = useState<TaskCounts>({ total: 0, pending: 0, completed: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('dueDate');

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    const id = Date.now();
    setToast({ id, type, text });
    toastTimerRef.current = window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 4000);
  }, []);

  const loadTasks = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await fetchTasks();
      setTasks(data.tasks);
      setCounts(data.counts);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to load tasks from the server.';
      setLoadError(message);
      showToast('error', message);
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadTasks();
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [loadTasks]);

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = tasks.filter((task) => {
      if (statusFilter === 'pending' && task.status !== 'Pending') return false;
      if (statusFilter === 'completed' && task.status !== 'Completed') return false;
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
      if (query && !task.title.toLowerCase().includes(query)) return false;
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'priority') {
        const rankDiff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
        if (rankDiff !== 0) return rankDiff;
        return a.dueDate.localeCompare(b.dueDate);
      }
      if (sortBy === 'newest') {
        return b.createdAt.localeCompare(a.createdAt);
      }
      // Default: dueDate ascending, then priority
      const dateDiff = a.dueDate.localeCompare(b.dueDate);
      if (dateDiff !== 0) return dateDiff;
      return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
    });
  }, [tasks, statusFilter, priorityFilter, searchQuery, sortBy]);

  function handleOpenCreateModal() {
    setEditingTask(null);
    setIsFormOpen(true);
  }

  function handleOpenEditModal(task: Task) {
    setEditingTask(task);
    setIsFormOpen(true);
  }

  function handleClearFilters() {
    setStatusFilter('all');
    setPriorityFilter('all');
    setSearchQuery('');
  }

  async function handleCreateTask(payload: CreateTaskPayload) {
    setIsSubmitting(true);
    try {
      const response = await createTaskApi(payload);
      setTasks((prev) => [response.task, ...prev]);
      setCounts(response.counts);
      setIsFormOpen(false);
      showToast('success', response.message || 'Task created successfully.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create task.';
      showToast('error', message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleUpdateTask(id: string, payload: UpdateTaskPayload) {
    setIsSubmitting(true);
    try {
      const response = await updateTaskApi(id, payload);
      setTasks((prev) => prev.map((t) => (t.id === id ? response.task : t)));
      setCounts(response.counts);
      setIsFormOpen(false);
      setEditingTask(null);
      showToast('success', response.message || 'Task updated successfully.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update task.';
      showToast('error', message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleToggleStatus(task: Task) {
    const nextStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    setTogglingId(task.id);
    try {
      const response = await updateTaskApi(task.id, { status: nextStatus });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? response.task : t)));
      setCounts(response.counts);
      showToast(
        'success',
        nextStatus === 'Completed' ? 'Task marked as completed.' : 'Task marked as pending.'
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update task status.';
      showToast('error', message);
    } finally {
      setTogglingId(null);
    }
  }

  async function handleConfirmDelete(task: Task) {
    setIsDeleting(true);
    try {
      const response = await deleteTaskApi(task.id);
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
      setCounts(response.counts);
      setDeletingTask(null);
      showToast('success', response.message || 'Task deleted successfully.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete task.';
      showToast('error', message);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div id="top" className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        priorityFilter={priorityFilter}
        onPriorityChange={setPriorityFilter}
        counts={counts}
        tasks={tasks}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          onOpenSidebar={() => setIsSidebarOpen(true)}
          onNewTask={handleOpenCreateModal}
          statusFilter={statusFilter}
          priorityFilter={priorityFilter}
        />

        <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          <StatsStrip counts={counts} />

          <Toolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            priorityFilter={priorityFilter}
            onPriorityChange={setPriorityFilter}
            sortBy={sortBy}
            onSortChange={setSortBy}
            counts={counts}
          />

          {loadError && !isLoading ? (
            <div
              role="alert"
              className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-white px-6 py-12 text-center"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <AlertCircle className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-3 font-display text-base font-semibold text-slate-900">
                Unable to load tasks
              </h2>
              <p className="mt-1 max-w-sm text-sm text-slate-600">{loadError}</p>
              <button
                type="button"
                onClick={loadTasks}
                className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          ) : (
            <TaskList
              tasks={filteredTasks}
              totalTaskCount={tasks.length}
              isLoading={isLoading}
              togglingId={togglingId}
              onToggleStatus={handleToggleStatus}
              onEdit={handleOpenEditModal}
              onRequestDelete={setDeletingTask}
              onNewTask={handleOpenCreateModal}
              onClearFilters={handleClearFilters}
            />
          )}
        </main>
      </div>

      <TaskFormModal
        isOpen={isFormOpen}
        editingTask={editingTask}
        isSubmitting={isSubmitting}
        onClose={() => {
          if (!isSubmitting) {
            setIsFormOpen(false);
            setEditingTask(null);
          }
        }}
        onCreate={handleCreateTask}
        onUpdate={handleUpdateTask}
      />

      <DeleteModal
        task={deletingTask}
        isDeleting={isDeleting}
        onCancel={() => !isDeleting && setDeletingTask(null)}
        onConfirm={handleConfirmDelete}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
