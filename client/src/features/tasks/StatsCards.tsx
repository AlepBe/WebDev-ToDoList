import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
} from 'lucide-react';
import { DashboardStats } from '../../types/task';

interface StatsCardsProps {
  stats: DashboardStats;
}

export function StatsCards({ stats }: StatsCardsProps) {
  return (
    <section aria-label="Task statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {/* Total Tasks */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-500">Total Tasks</span>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <ClipboardList className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
        <p
          data-testid="stat-total"
          className="mt-3 text-2xl font-bold tracking-tight text-slate-900"
        >
          {stats.total}
        </p>
        <div className="mt-3 flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${stats.completionPercentage}%` }}
            />
          </div>
          <span className="text-xs font-medium text-slate-500">
            {stats.completionPercentage}% done
          </span>
        </div>
      </div>

      {/* Active Tasks */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-500">Active Tasks</span>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
            <Clock className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
        <p
          data-testid="stat-active"
          className="mt-3 text-2xl font-bold tracking-tight text-slate-900"
        >
          {stats.active}
        </p>
        <p className="mt-2.5 text-xs text-slate-500">
          {stats.highPriorityActive > 0
            ? `${stats.highPriorityActive} high priority pending`
            : 'Currently in progress'}
        </p>
      </div>

      {/* Completed Tasks */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-500">Completed</span>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
        <p
          data-testid="stat-completed"
          className="mt-3 text-2xl font-bold tracking-tight text-slate-900"
        >
          {stats.completed}
        </p>
        <p className="mt-2.5 text-xs text-emerald-600 font-medium">
          {stats.completionPercentage}% completion rate
        </p>
      </div>

      {/* Overdue Tasks */}
      <div
        className={`rounded-xl border p-5 shadow-xs ${
          stats.overdue > 0
            ? 'border-rose-200 bg-rose-50/40'
            : 'border-slate-200/90 bg-white'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-500">Overdue</span>
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-lg ${
              stats.overdue > 0
                ? 'bg-rose-100 text-rose-600'
                : 'bg-slate-100 text-slate-500'
            }`}
          >
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
        <p
          data-testid="stat-overdue"
          className={`mt-3 text-2xl font-bold tracking-tight ${
            stats.overdue > 0 ? 'text-rose-700' : 'text-slate-900'
          }`}
        >
          {stats.overdue}
        </p>
        <p
          className={`mt-2.5 text-xs font-medium ${
            stats.overdue > 0 ? 'text-rose-600' : 'text-slate-500'
          }`}
        >
          {stats.overdue > 0 ? 'Needs immediate review' : 'All deadlines on track'}
        </p>
      </div>
    </section>
  );
}
