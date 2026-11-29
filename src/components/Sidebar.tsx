import { CheckCircle2, Clock, Flag, Layers, X } from 'lucide-react';
import type { PriorityFilter, StatusFilter, Task, TaskCounts, TaskPriority } from '../types/task';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  statusFilter: StatusFilter;
  onStatusChange: (status: StatusFilter) => void;
  priorityFilter: PriorityFilter;
  onPriorityChange: (priority: PriorityFilter) => void;
  counts: TaskCounts;
  tasks: Task[];
}

export function Sidebar({
  isOpen,
  onClose,
  statusFilter,
  onStatusChange,
  priorityFilter,
  onPriorityChange,
  counts,
  tasks,
}: SidebarProps) {
  const priorityCounts: Record<TaskPriority, number> = {
    High: tasks.filter((t) => t.priority === 'High').length,
    Medium: tasks.filter((t) => t.priority === 'Medium').length,
    Low: tasks.filter((t) => t.priority === 'Low').length,
  };

  const completionPct =
    counts.total > 0 ? Math.round((counts.completed / counts.total) * 100) : 0;

  const statusItems: Array<{
    id: StatusFilter;
    label: string;
    count: number;
    icon: typeof Layers;
  }> = [
    { id: 'all', label: 'All Tasks', count: counts.total, icon: Layers },
    { id: 'pending', label: 'Pending', count: counts.pending, icon: Clock },
    { id: 'completed', label: 'Completed', count: counts.completed, icon: CheckCircle2 },
  ];

  const priorityItems: Array<{
    id: PriorityFilter;
    label: string;
    count: number;
    colorClass: string;
  }> = [
    { id: 'all', label: 'All Priorities', count: counts.total, colorClass: 'text-slate-500' },
    { id: 'High', label: 'High Priority', count: priorityCounts.High, colorClass: 'text-red-600' },
    {
      id: 'Medium',
      label: 'Medium Priority',
      count: priorityCounts.Medium,
      colorClass: 'text-amber-600',
    },
    { id: 'Low', label: 'Low Priority', count: priorityCounts.Low, colorClass: 'text-blue-600' },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200 px-4 py-5">
      <div className="space-y-8">
        {/* Brand Zone: Clean single-line wordmark */}
        <div className="flex items-center justify-between px-2">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onStatusChange('all');
              onPriorityChange('all');
              onClose();
            }}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md"
          >
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-xs"
              aria-hidden="true"
            >
              <CheckCircle2 className="h-4 w-4" strokeWidth={2.25} />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900">
              TaskFlow
            </span>
          </a>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Status Navigation */}
        <nav aria-label="Task views" className="space-y-1.5">
          <p className="px-2.5 pb-1 text-xs font-semibold text-slate-500">Views</p>
          {statusItems.map((item) => {
            const Icon = item.icon;
            const active = statusFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onStatusChange(item.id);
                  onClose();
                }}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  active
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 whitespace-nowrap">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-blue-600' : 'text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                <span
                  className={`font-mono text-xs tabular-nums ${
                    active ? 'font-semibold text-blue-700' : 'text-slate-500'
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Priority Filter Navigation */}
        <nav aria-label="Priority filters" className="space-y-1.5">
          <p className="px-2.5 pb-1 text-xs font-semibold text-slate-500">Priority</p>
          {priorityItems.map((item) => {
            const active = priorityFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onPriorityChange(item.id);
                  onClose();
                }}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  active
                    ? 'bg-violet-50 text-violet-700'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 whitespace-nowrap">
                  <Flag
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-violet-600' : item.colorClass
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                <span
                  className={`font-mono text-xs tabular-nums ${
                    active ? 'font-semibold text-violet-700' : 'text-slate-500'
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Completion Progress Summary */}
      <div className="border-t border-slate-200 pt-4 px-2">
        <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
          <span className="font-medium">Completion</span>
          <span className="font-mono tabular-nums font-medium text-slate-900">
            {completionPct}%
          </span>
        </div>
        <div
          className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-valuenow={completionPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Task completion progress"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all duration-200"
            style={{ width: `${completionPct}%` }}
          />
        </div>
        <p className="mt-2 font-mono text-xs tabular-nums text-slate-500">
          {counts.completed} of {counts.total} tasks completed
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">{sidebarContent}</aside>

      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/35 transition-opacity"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-72 max-w-[85vw] h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
