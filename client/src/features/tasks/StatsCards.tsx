import { DashboardStats, TaskStatusFilter } from '../../types/task';

interface StatsCardsProps {
  stats: DashboardStats;
  statusFilter: TaskStatusFilter;
  overdueOnly: boolean;
  onQuickFilter: (next: 'all' | 'active' | 'completed' | 'overdue') => void;
}

export function StatsCards({
  stats,
  statusFilter,
  overdueOnly,
  onQuickFilter,
}: StatsCardsProps) {
  const progressScale = Math.min(
    1,
    Math.max(0, stats.completionPercentage / 100)
  );

  const items: Array<{
    key: 'all' | 'active' | 'completed' | 'overdue';
    label: string;
    value: number;
    testId: string;
    dotClass: string;
    active: boolean;
  }> = [
    {
      key: 'all',
      label: 'Total',
      value: stats.total,
      testId: 'stat-total',
      dotClass: 'bg-black',
      active: statusFilter === 'all' && !overdueOnly,
    },
    {
      key: 'active',
      label: 'Active',
      value: stats.active,
      testId: 'stat-active',
      dotClass: 'bg-tf-coral',
      active: statusFilter === 'active' && !overdueOnly,
    },
    {
      key: 'completed',
      label: 'Completed',
      value: stats.completed,
      testId: 'stat-completed',
      dotClass: 'bg-emerald-500',
      active: statusFilter === 'completed',
    },
    {
      key: 'overdue',
      label: 'Overdue',
      value: stats.overdue,
      testId: 'stat-overdue',
      dotClass: stats.overdue > 0 ? 'bg-rose-500' : 'bg-tf-lavender',
      active: overdueOnly,
    },
  ];

  return (
    <section
      aria-label="Task statistics"
      className="tf-glass-card flex flex-wrap items-center justify-between gap-2 rounded-[20px] border border-white/80 px-3.5 py-2 shadow-[0_8px_24px_-12px_rgba(31,20,56,0.06)]"
    >
      <div className="flex flex-wrap items-center gap-1.5">
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => onQuickFilter(item.key)}
            aria-pressed={item.active}
            className={`inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-tf-coral focus-visible:outline-hidden ${
              item.active
                ? 'bg-white text-black shadow-[0_2px_10px_rgba(0,0,0,0.06)]'
                : 'text-neutral-600 hover:bg-white/60 hover:text-black'
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${item.dotClass}`}
            />
            <span>{item.label}</span>
            <span
              data-testid={item.testId}
              className="font-semibold text-black tabular-nums"
            >
              {item.value}
            </span>
          </button>
        ))}
      </div>

      {/* Subtle Completion Progress Indicator */}
      <div className="flex items-center gap-2 pl-1">
        <div
          role="progressbar"
          aria-label="Task completion percentage"
          aria-valuenow={stats.completionPercentage}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-1.5 w-16 overflow-hidden rounded-full bg-white/90"
        >
          <div
            className="h-full w-full origin-left rounded-full bg-tf-coral transition-transform duration-300"
            style={{ transform: `scaleX(${progressScale})` }}
          />
        </div>
        <span className="text-xs font-semibold text-black tabular-nums">
          {stats.completionPercentage}%
        </span>
      </div>
    </section>
  );
}
