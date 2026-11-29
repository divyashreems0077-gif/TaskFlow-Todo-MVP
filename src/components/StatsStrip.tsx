import type { TaskCounts } from '../types/task';

interface StatsStripProps {
  counts: TaskCounts;
}

export function StatsStrip({ counts }: StatsStripProps) {
  const completionRate =
    counts.total > 0 ? Math.round((counts.completed / counts.total) * 100) : 0;

  return (
    <section
      aria-label="Task summary"
      className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 rounded-xl border border-slate-200 bg-white"
    >
      <div className="px-5 py-4">
        <p className="text-xs font-medium text-slate-500">Total Tasks</p>
        <div className="mt-1 flex items-baseline gap-2.5">
          <span className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {counts.total}
          </span>
          <span className="text-xs text-slate-500">Saved in workspace</span>
        </div>
      </div>

      <div className="px-5 py-4">
        <p className="text-xs font-medium text-slate-500">Pending</p>
        <div className="mt-1 flex items-baseline gap-2.5">
          <span className="font-mono text-2xl font-semibold tabular-nums text-violet-700">
            {counts.pending}
          </span>
          <span className="text-xs text-slate-500">Remaining to complete</span>
        </div>
      </div>

      <div className="px-5 py-4">
        <p className="text-xs font-medium text-slate-500">Completed</p>
        <div className="mt-1 flex items-baseline gap-2.5">
          <span className="font-mono text-2xl font-semibold tabular-nums text-emerald-700">
            {counts.completed}
          </span>
          <span className="font-mono text-xs tabular-nums text-slate-500">
            {completionRate}% done
          </span>
        </div>
      </div>
    </section>
  );
}
