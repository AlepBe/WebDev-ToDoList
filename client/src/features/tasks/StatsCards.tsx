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
  const completedFlex = stats.total === 0 ? 0 : stats.completed;
  const onTrackFlex = stats.total === 0 ? 0 : stats.onTrackActive;
  const overdueFlex = stats.total === 0 ? 0 : stats.overdue;

  const cells: Array<{
    id: SidebarView;
    testId: string;
    label: string;
    value: number;
    meta: string;
    accentBar: string;
    valueTone?: string;
    cellTint?: string;
  }> = [
    {
      id: 'all',
      testId: 'stat-total',
      label: 'Total Recorded',
      value: stats.total,
      meta:
        stats.total === 0
          ? '0 items in database'
          : `${stats.completed} done, ${stats.active} open`,
      accentBar: 'bg-slate-900',
    },
    {
      id: 'active',
      testId: 'stat-active',
      label: 'Active Queue',
      value: stats.active,
      meta:
        stats.highPriorityActive > 0
          ? `${stats.highPriorityActive} high priority`
          : '0 high priority',
      accentBar: 'bg-indigo-600',
    },
    {
      id: 'completed',
      testId: 'stat-completed',
      label: 'Completed',
      value: stats.completed,
      meta: `${stats.completionPercentage}% completion rate`,
      accentBar: 'bg-emerald-600',
      valueTone: stats.completed > 0 ? 'text-emerald-700' : 'text-slate-900',
    },
    {
      id: 'overdue',
      testId: 'stat-overdue',
      label: 'Overdue',
      value: stats.overdue,
      meta:
        stats.overdue > 0 ? 'Requires attention' : 'All within due dates',
      accentBar: 'bg-rose-600',
      valueTone: stats.overdue > 0 ? 'text-rose-700' : 'text-slate-900',
      cellTint: stats.overdue > 0 ? 'bg-rose-50/35' : '',
    },
  ];

  return (
    <section
      aria-label="Task statistics"
      className="overflow-hidden rounded-xl border border-slate-200/95 bg-white shadow-2xs"
    >
      {/* Multi-Segment Execution Distribution Bar */}
      <div className="flex flex-col gap-2.5 border-b border-slate-200/80 bg-slate-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-700">
            Queue Breakdown
          </span>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-[2px] bg-emerald-500"
              />
              <span className="font-mono-data text-[11px]">
                {stats.completed}
              </span>{' '}
              Done
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-[2px] bg-indigo-600"
              />
              <span className="font-mono-data text-[11px]">
                {stats.onTrackActive}
              </span>{' '}
              On Track
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-[2px] bg-rose-500"
              />
              <span className="font-mono-data text-[11px]">
                {stats.overdue}
              </span>{' '}
              Overdue
            </span>
          </div>
        </div>

        {/* Segmented Proportional Track */}
        <div
          aria-hidden="true"
          className="flex h-2 w-full overflow-hidden rounded-sm bg-slate-200/80 sm:w-56"
        >
          {stats.total > 0 ? (
            <>
              {completedFlex > 0 ? (
                <div
                  className="h-full bg-emerald-500"
                  style={{ flexGrow: completedFlex }}
                />
              ) : null}
              {onTrackFlex > 0 ? (
                <div
                  className="h-full bg-indigo-600"
                  style={{ flexGrow: onTrackFlex }}
                />
              ) : null}
              {overdueFlex > 0 ? (
                <div
                  className="h-full bg-rose-500"
                  style={{ flexGrow: overdueFlex }}
                />
              ) : null}
            </>
          ) : null}
        </div>
      </div>

      {/* 4-Cell Swiss Hairline Telemetry Grid */}
      <div className="grid grid-cols-2 divide-x divide-slate-200/80 lg:grid-cols-4">
        {cells.map((cell, index) => {
          const isSelected = activeView === cell.id;
          const topBorderMobile =
            index >= 2 ? 'border-t border-slate-200/80 lg:border-t-0' : '';

          return (
            <button
              key={cell.id}
              type="button"
              onClick={() => onSelectView?.(cell.id)}
              aria-pressed={isSelected}
              className={`relative flex w-full cursor-pointer flex-col justify-between px-4 py-3.5 text-left transition-colors hover:bg-slate-50/90 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-hidden focus-visible:ring-inset sm:px-5 sm:py-4 ${topBorderMobile} ${
                cell.cellTint ?? ''
              } ${isSelected ? 'bg-slate-50/80' : ''}`}
            >
              {isSelected ? (
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-[2.5px] ${cell.accentBar}`}
                />
              ) : null}

              <span className="text-xs font-medium text-slate-500">
                {cell.label}
              </span>

              <div className="mt-1.5 flex items-baseline justify-between gap-2">
                <p
                  data-testid={cell.testId}
                  className={`font-mono-data text-2xl font-semibold tracking-tight sm:text-[28px] ${
                    cell.valueTone ?? 'text-slate-900'
                  }`}
                >
                  {cell.value}
                </p>
              </div>

              <p className="mt-1.5 text-[11px] font-medium text-slate-500">
                {cell.meta}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
