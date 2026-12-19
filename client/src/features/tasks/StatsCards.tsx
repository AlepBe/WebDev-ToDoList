import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
} from 'lucide-react';
import { DashboardStats, SidebarView } from '../../types/task';

interface StatsCardsProps {
  stats: DashboardStats;
  activeView?: SidebarView;
  onSelectView?: (view: SidebarView) => void;
}

export function StatsCards({
  stats,
  activeView,
  onSelectView,
}: StatsCardsProps) {
  const progressScale = Math.min(
    1,
    Math.max(0, stats.completionPercentage / 100)
  );

  return (
    <section
      aria-label="Task statistics"
      className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs"
    >
      <div className="grid grid-cols-1 divide-y divide-slate-200/80 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        {/* Total Tasks */}
        <button
          type="button"
          onClick={() => onSelectView?.('all')}
          aria-pressed={activeView === 'all'}
          className={`flex w-full cursor-pointer flex-col justify-between p-5 text-left transition-colors hover:bg-slate-50/80 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-hidden focus-visible:ring-inset sm:border-r sm:border-b sm:border-slate-200/80 lg:border-0 ${
            activeView === 'all' ? 'bg-slate-50/50' : ''
          }`}
        >
          <div className="flex w-full items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Total Tasks
            </span>
            <ClipboardList
              className="h-4 w-4 text-indigo-600"
              aria-hidden="true"
            />
          </div>

          <p
            data-testid="stat-total"
            className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900 tabular-nums"
          >
            {stats.total}
          </p>

          <div className="mt-3 flex w-full items-center gap-2.5">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full w-full origin-left rounded-full bg-indigo-600 transition-transform duration-300"
                style={{ transform: `scaleX(${progressScale})` }}
              />
            </div>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              {stats.completionPercentage}%
            </span>
          </div>
        </button>

        {/* Active Tasks */}
        <button
          type="button"
          onClick={() => onSelectView?.('active')}
          aria-pressed={activeView === 'active'}
          className={`flex w-full cursor-pointer flex-col justify-between p-5 text-left transition-colors hover:bg-slate-50/80 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-hidden focus-visible:ring-inset sm:border-b sm:border-slate-200/80 lg:border-0 ${
            activeView === 'active' ? 'bg-slate-50/50' : ''
          }`}
        >
          <div className="flex w-full items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Active Tasks
            </span>
            <Clock className="h-4 w-4 text-sky-600" aria-hidden="true" />
          </div>

          <p
            data-testid="stat-active"
            className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900 tabular-nums"
          >
            {stats.active}
          </p>

          <p className="mt-3 text-xs text-slate-500 tabular-nums">
            {stats.highPriorityActive > 0
              ? `${stats.highPriorityActive} high-priority open`
              : 'In progress'}
          </p>
        </button>

        {/* Completed Tasks */}
        <button
          type="button"
          onClick={() => onSelectView?.('completed')}
          aria-pressed={activeView === 'completed'}
          className={`flex w-full cursor-pointer flex-col justify-between p-5 text-left transition-colors hover:bg-slate-50/80 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-hidden focus-visible:ring-inset sm:border-r sm:border-slate-200/80 lg:border-0 ${
            activeView === 'completed' ? 'bg-slate-50/50' : ''
          }`}
        >
          <div className="flex w-full items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Completed
            </span>
            <CheckCircle2
              className="h-4 w-4 text-emerald-600"
              aria-hidden="true"
            />
          </div>

          <p
            data-testid="stat-completed"
            className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900 tabular-nums"
          >
            {stats.completed}
          </p>

          <p className="mt-3 text-xs font-medium text-emerald-700 tabular-nums">
            {stats.completionPercentage}% completion rate
          </p>
        </button>

        {/* Overdue Tasks */}
        <button
          type="button"
          onClick={() => onSelectView?.('overdue')}
          aria-pressed={activeView === 'overdue'}
          className={`flex w-full cursor-pointer flex-col justify-between p-5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-hidden focus-visible:ring-inset ${
            stats.overdue > 0
              ? 'bg-rose-50/40 hover:bg-rose-50/70'
              : activeView === 'overdue'
                ? 'bg-slate-50/50 hover:bg-slate-50/80'
                : 'hover:bg-slate-50/80'
          }`}
        >
          <div className="flex w-full items-center justify-between">
            <span
              className={`text-xs font-medium ${
                stats.overdue > 0 ? 'text-rose-700' : 'text-slate-500'
              }`}
            >
              Overdue
            </span>
            <AlertTriangle
              className={`h-4 w-4 ${
                stats.overdue > 0 ? 'text-rose-600' : 'text-slate-400'
              }`}
              aria-hidden="true"
            />
          </div>

          <p
            data-testid="stat-overdue"
            className={`mt-2.5 text-3xl font-bold tracking-tight tabular-nums ${
              stats.overdue > 0 ? 'text-rose-700' : 'text-slate-900'
            }`}
          >
            {stats.overdue}
          </p>

          <p
            className={`mt-3 text-xs font-medium ${
              stats.overdue > 0 ? 'text-rose-600' : 'text-slate-500'
            }`}
          >
            {stats.overdue > 0 ? 'Past scheduled deadline' : 'All deadlines on track'}
          </p>
        </button>
      </div>
    </section>
  );
}
