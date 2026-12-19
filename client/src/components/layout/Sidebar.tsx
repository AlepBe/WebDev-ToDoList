import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Flame,
  Layers,
  X,
} from 'lucide-react';
import {
  DashboardStats,
  SidebarView,
  TaskPriority,
  TaskPriorityFilter,
} from '../../types/task';

interface SidebarProps {
  activeView: SidebarView;
  onSelectView: (view: SidebarView) => void;
  priorityFilter: TaskPriorityFilter;
  onQuickFilterPriority: (priority: TaskPriority) => void;
  stats: DashboardStats;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeView,
  onSelectView,
  priorityFilter,
  onQuickFilterPriority,
  stats,
  isOpenMobile,
  onCloseMobile,
}: SidebarProps) {
  const navItems: Array<{
    id: SidebarView;
    label: string;
    count: number;
    icon: typeof Layers;
    badgeTone?: 'default' | 'alert';
  }> = [
    {
      id: 'all',
      label: 'All Tasks',
      count: stats.total,
      icon: Layers,
    },
    {
      id: 'active',
      label: 'Active Queue',
      count: stats.active,
      icon: Clock,
    },
    {
      id: 'completed',
      label: 'Completed',
      count: stats.completed,
      icon: CheckCircle2,
    },
    {
      id: 'high-priority',
      label: 'High Priority',
      count: stats.highPriorityActive,
      icon: Flame,
    },
    {
      id: 'overdue',
      label: 'Overdue',
      count: stats.overdue,
      icon: AlertCircle,
      badgeTone: stats.overdue > 0 ? 'alert' : 'default',
    },
  ];

  const priorityRows: Array<{
    priority: TaskPriority;
    count: number;
    barClass: string;
  }> = [
    {
      priority: 'High',
      count: stats.highPriorityActive,
      barClass: 'bg-rose-500',
    },
    {
      priority: 'Medium',
      count: stats.mediumPriorityActive,
      barClass: 'bg-amber-400',
    },
    {
      priority: 'Low',
      count: stats.lowPriorityActive,
      barClass: 'bg-sky-400',
    },
  ];

  const handleSelect = (view: SidebarView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const handlePriorityClick = (priority: TaskPriority) => {
    onQuickFilterPriority(priority);
    onCloseMobile();
  };

  const progressScale = Math.min(
    1,
    Math.max(0, stats.completionPercentage / 100)
  );

  const renderSidebarContent = (isMobileDrawer: boolean) => (
    <div className="flex h-full flex-col border-r border-slate-800 bg-slate-950 text-slate-300">
      {/* Architectural Brand Block */}
      <div className="flex h-14 items-center justify-between border-b border-slate-800/90 px-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md border border-indigo-400/30 bg-indigo-600 text-white shadow-2xs">
            <svg
              viewBox="0 0 16 16"
              fill="none"
              className="h-3.5 w-3.5"
              aria-hidden="true"
            >
              <path
                d="M2.5 4.5H13.5M2.5 8H9.5M2.5 11.5H6.5M10.5 10.5L12 12L14.5 9"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="flex items-baseline gap-2">
            <span
              translate="no"
              className="text-sm font-bold tracking-tight text-white"
            >
              TaskFlow
            </span>
            <span className="font-mono-data rounded border border-slate-800 bg-slate-900 px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
              Workspace
            </span>
          </div>
        </div>

        {isMobileDrawer ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="cursor-pointer rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-hidden lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {/* Navigation & Priority Matrix */}
      <div className="flex-1 space-y-6 overflow-y-auto overscroll-contain px-3 py-4">
        <nav aria-label="Workspace views" className="space-y-0.5">
          <p className="mb-2 px-2.5 text-xs font-medium text-slate-500">
            Views
          </p>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-hidden ${
                  isActive
                    ? 'bg-slate-800/90 text-white ring-1 ring-slate-700/80'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
              >
                {isActive ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 bottom-1.5 left-0 w-[3px] rounded-r bg-indigo-400"
                  />
                ) : null}

                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 ${
                      isActive
                        ? 'text-indigo-400'
                        : item.badgeTone === 'alert'
                          ? 'text-rose-400'
                          : 'text-slate-500'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>

                <span
                  className={`font-mono-data inline-flex min-w-[24px] items-center justify-center rounded px-1.5 py-0.5 text-[11px] font-medium ${
                    isActive
                      ? 'bg-slate-950/80 text-indigo-300'
                      : item.badgeTone === 'alert'
                        ? 'bg-rose-500/15 text-rose-300'
                        : 'text-slate-500'
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Structural Active Priority Breakdown */}
        <div className="border-t border-slate-800/80 pt-4">
          <div className="mb-2.5 flex items-center justify-between px-2.5">
            <span className="text-xs font-medium text-slate-500">
              Active by Priority
            </span>
            <span className="font-mono-data text-[11px] text-slate-500">
              {stats.active} open
            </span>
          </div>

          <div className="space-y-1">
            {priorityRows.map((row) => {
              const ratio =
                stats.active === 0
                  ? 0
                  : Math.min(1, Math.max(0, row.count / stats.active));
              const isSelected = priorityFilter === row.priority;

              return (
                <button
                  key={row.priority}
                  type="button"
                  onClick={() => handlePriorityClick(row.priority)}
                  className={`group flex w-full cursor-pointer flex-col gap-1.5 rounded-md px-2.5 py-1.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-hidden ${
                    isSelected
                      ? 'bg-slate-800/70 text-white'
                      : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                  }`}
                >
                  <div className="flex w-full items-center justify-between text-xs">
                    <span className="font-medium">{row.priority}</span>
                    <span className="font-mono-data text-[11px] text-slate-400">
                      {row.count}
                    </span>
                  </div>
                  <div className="h-1 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full w-full origin-left rounded-full transition-transform duration-300 ${row.barClass}`}
                      style={{ transform: `scaleX(${ratio})` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Execution Meter & Shortcuts Footer */}
      <div className="space-y-3 border-t border-slate-800/90 bg-slate-950 p-3.5">
        <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-300">Queue Progress</span>
            <span className="font-mono-data font-semibold text-indigo-400">
              {stats.completionPercentage}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Task completion percentage"
            aria-valuenow={stats.completionPercentage}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800"
          >
            <div
              className="h-full w-full origin-left rounded-full bg-indigo-500 transition-transform duration-300"
              style={{ transform: `scaleX(${progressScale})` }}
            />
          </div>

          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>Completed ratio</span>
            <span className="font-mono-data text-slate-300">
              {stats.completed}/{stats.total}
            </span>
          </div>
        </div>

        <div className="hidden items-center justify-between px-1 text-[11px] text-slate-500 lg:flex">
          <span className="inline-flex items-center gap-1.5">
            <kbd className="font-mono-data rounded border border-slate-800 bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-400">
              N
            </kbd>
            New task
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="font-mono-data rounded border border-slate-800 bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-400">
              /
            </kbd>
            Search
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:z-30 lg:flex lg:w-60 lg:flex-col">
        {renderSidebarContent(false)}
      </aside>

      {isOpenMobile ? (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 flex w-72 max-w-[85vw] flex-col shadow-2xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      ) : null}
    </>
  );
}
