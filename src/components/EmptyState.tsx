import { ClipboardList, Plus, RotateCcw, SearchX } from 'lucide-react';

interface EmptyStateProps {
  hasAnyTasks: boolean;
  onNewTask: () => void;
  onClearFilters: () => void;
}

export function EmptyState({ hasAnyTasks, onNewTask, onClearFilters }: EmptyStateProps) {
  if (!hasAnyTasks) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <ClipboardList className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-lg font-semibold text-slate-900">
          No tasks on your list yet
        </h2>
        <p className="mt-1.5 max-w-sm text-sm text-slate-600">
          Add your first task with a title, due date, and priority to start organizing your work.
        </p>
        <button
          type="button"
          onClick={onNewTask}
          className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Create First Task</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
        <SearchX className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="mt-4 font-display text-lg font-semibold text-slate-900">
        No matching tasks found
      </h2>
      <p className="mt-1.5 max-w-sm text-sm text-slate-600">
        No tasks match your current search or filter settings. Clear your filters to view all saved
        tasks.
      </p>
      <button
        type="button"
        onClick={onClearFilters}
        className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0"
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        <span>Clear Filters</span>
      </button>
    </div>
  );
}
