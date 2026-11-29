import { Menu, Plus } from 'lucide-react';
import type { PriorityFilter, StatusFilter } from '../types/task';

interface HeaderProps {
  onOpenSidebar: () => void;
  onNewTask: () => void;
  statusFilter: StatusFilter;
  priorityFilter: PriorityFilter;
}

export function Header({
  onOpenSidebar,
  onNewTask,
  statusFilter,
  priorityFilter,
}: HeaderProps) {
  const viewTitleMap: Record<StatusFilter, string> = {
    all: 'All Tasks',
    pending: 'Pending Tasks',
    completed: 'Completed Tasks',
  };

  const subtitleParts = [viewTitleMap[statusFilter]];
  if (priorityFilter !== 'all') {
    subtitleParts.push(`${priorityFilter} Priority`);
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
          className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 shrink-0"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-slate-500 whitespace-nowrap">TaskFlow Workspace</span>
          <span className="hidden sm:inline text-slate-300" aria-hidden="true">
            /
          </span>
          <h1 className="font-display text-base sm:text-lg font-semibold text-slate-900 truncate">
            {subtitleParts.join(' · ')}
          </h1>
        </div>
      </div>

      <button
        type="button"
        onClick={onNewTask}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-700 active:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        <span>New Task</span>
      </button>
    </header>
  );
}

