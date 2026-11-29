import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Flag,
  Pencil,
  Trash2,
} from 'lucide-react';
import type { Task, TaskPriority } from '../types/task';
import { EmptyState } from './EmptyState';

interface TaskListProps {
  tasks: Task[];
  totalTaskCount: number;
  isLoading: boolean;
  togglingId: string | null;
  onToggleStatus: (task: Task) => void;
  onEdit: (task: Task) => void;
  onRequestDelete: (task: Task) => void;
  onNewTask: () => void;
  onClearFilters: () => void;
}

function formatDueDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return dateStr;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function isTaskOverdue(task: Task): boolean {
  if (task.status === 'Completed') return false;
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
  return task.dueDate < todayStr;
}

function getPriorityStyle(priority: TaskPriority): { textClass: string; label: string } {
  switch (priority) {
    case 'High':
      return { textClass: 'text-red-700 font-medium', label: 'High priority' };
    case 'Medium':
      return { textClass: 'text-amber-700 font-medium', label: 'Medium priority' };
    case 'Low':
      return { textClass: 'text-blue-700 font-medium', label: 'Low priority' };
  }
}

export function TaskList({
  tasks,
  totalTaskCount,
  isLoading,
  togglingId,
  onToggleStatus,
  onEdit,
  onRequestDelete,
  onNewTask,
  onClearFilters,
}: TaskListProps) {
  if (isLoading) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading tasks"
        className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white"
      >
        {[0, 1, 2].map((item) => (
          <div key={item} className="flex items-start gap-4 px-5 py-4">
            <div className="mt-1 h-5 w-5 rounded-full bg-slate-200 shrink-0" />
            <div className="flex-1 space-y-2.5">
              <div className="h-4 w-48 rounded bg-slate-200" />
              <div className="h-3.5 w-3/4 rounded bg-slate-100" />
              <div className="h-3 w-56 rounded bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <EmptyState
        hasAnyTasks={totalTaskCount > 0}
        onNewTask={onNewTask}
        onClearFilters={onClearFilters}
      />
    );
  }

  return (
    <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white overflow-hidden">
      {tasks.map((task) => {
        const isCompleted = task.status === 'Completed';
        const overdue = isTaskOverdue(task);
        const priorityInfo = getPriorityStyle(task.priority);
        const isToggling = togglingId === task.id;

        return (
          <article
            key={task.id}
            className={`group flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-5 transition-colors duration-150 ${
              isCompleted ? 'bg-slate-50/70' : 'hover:bg-slate-50/60'
            }`}
          >
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              {/* Accessible Completion Toggle */}
              <button
                type="button"
                disabled={isToggling}
                onClick={() => onToggleStatus(task)}
                aria-label={
                  isCompleted
                    ? `Mark "${task.title}" as pending`
                    : `Mark "${task.title}" as completed`
                }
                aria-pressed={isCompleted}
                className="inline-flex h-11 w-11 -ml-2 -mt-2 shrink-0 items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-50"
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full border transition-colors duration-150 ${
                    isCompleted
                      ? 'border-blue-600 bg-gradient-to-br from-blue-600 to-violet-600 text-white'
                      : 'border-slate-300 bg-white group-hover:border-blue-500'
                  }`}
                >
                  {isCompleted && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                </span>
              </button>

              {/* Task Content */}
              <div className="min-w-0 flex-1 space-y-1.5">
                <h2
                  className={`font-display text-base font-semibold leading-snug break-words ${
                    isCompleted ? 'text-slate-500 line-through' : 'text-slate-900'
                  }`}
                >
                  {task.title}
                </h2>

                {task.description && (
                  <p
                    className={`text-sm leading-relaxed break-words ${
                      isCompleted ? 'text-slate-400' : 'text-slate-600'
                    }`}
                  >
                    {task.description}
                  </p>
                )}

                {/* Unboxed Metadata Line */}
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-0.5 text-xs text-slate-500">
                  <span className={`inline-flex items-center gap-1 ${priorityInfo.textClass}`}>
                    <Flag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{priorityInfo.label}</span>
                  </span>

                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 font-mono tabular-nums ${
                      overdue ? 'text-red-700 font-medium' : 'text-slate-600'
                    }`}
                  >
                    {overdue ? (
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    )}
                    <span>
                      Due {formatDueDate(task.dueDate)}
                      {overdue ? ' (Overdue)' : ''}
                    </span>
                  </span>

                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 font-medium ${
                      isCompleted ? 'text-emerald-700' : 'text-violet-700'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>{task.status}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Row Actions */}
            <div className="flex items-center justify-end gap-2 pl-9 sm:pl-3 shrink-0">
              <button
                type="button"
                onClick={() => onEdit(task)}
                aria-label={`Edit "${task.title}"`}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0"
              >
                <Pencil className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>Edit</span>
              </button>

              <button
                type="button"
                onClick={() => onRequestDelete(task)}
                aria-label={`Delete "${task.title}"`}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-red-700 transition-colors duration-150 hover:border-red-200 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
