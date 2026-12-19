import {
  AlertCircle,
  CheckCircle2,
  CheckSquare,
  Clock,
  Flame,
  LayoutDashboard,
  X,
} from 'lucide-react';
import { DashboardStats, SidebarView } from '../../types/task';

interface SidebarProps {
  activeView: SidebarView;
  onSelectView: (view: SidebarView) => void;
  stats: DashboardStats;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeView,
  onSelectView,
  stats,
  isOpenMobile,
  onCloseMobile,
}: SidebarProps) {
  const navItems: Array<{
    id: SidebarView;
    label: string;
    count: number;
    icon: typeof LayoutDashboard;
    badgeTone?: 'default' | 'alert';
  }> = [
    {
      id: 'all',
      label: 'All Tasks',
      count: stats.total,
      icon: LayoutDashboard,
    },
    {
      id: 'active',
      label: 'Active Tasks',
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

  const handleSelect = (view: SidebarView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const progressScale = Math.min(
    1,
    Math.max(0, stats.completionPercentage / 100)
  );

  const renderSidebarContent = (isMobileDrawer: boolean) => (
    <div className="flex h-full flex-col border-r border-slate-800/90 bg-slate-950 text-slate-300">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs ring-1 ring-white/15">
            <CheckSquare className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <span
              translate="no"
              className="block text-[15px] font-bold tracking-tight text-white"
            >
              TaskFlow
            </span>
            <span className="block text-xs text-slate-400">
              Smart Task Management
            </span>
          </div>
        </div>

        {isMobileDrawer ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-hidden lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {/* Navigation Links */}
      <nav
        aria-label="Workspace views"
        className="flex-1 space-y-1 overflow-y-auto overscroll-contain px-3 py-5"
      >
        <p className="mb-2.5 px-3 text-xs font-medium text-slate-500">Views</p>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-hidden ${
                isActive
                  ? 'bg-slate-800/95 text-white ring-1 ring-white/10'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-100'
              }`}
            >
              {isActive ? (
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 left-0 h-4 w-0.5 -translate-y-1/2 rounded-r bg-indigo-400"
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
                className={`inline-flex min-w-[22px] items-center justify-center rounded-md px-1.5 py-0.5 text-xs font-semibold tabular-nums ${
                  isActive
                    ? 'bg-indigo-500/20 text-indigo-300'
                    : item.badgeTone === 'alert'
                      ? 'bg-rose-500/15 text-rose-300'
                      : 'bg-slate-900 text-slate-500'
                }`}
              >
                {item.count}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Completion Progress & Keyboard Hints */}
      <div className="space-y-3 border-t border-slate-800/80 p-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-slate-300">Completion Rate</span>
            <span className="font-semibold text-indigo-400 tabular-nums">
              {stats.completionPercentage}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Task completion percentage"
            aria-valuenow={stats.completionPercentage}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800"
          >
            <div
              className="h-full w-full origin-left rounded-full bg-indigo-500 transition-transform duration-300"
              style={{ transform: `scaleX(${progressScale})` }}
            />
          </div>

          <p className="mt-2 text-xs text-slate-400 tabular-nums">
            {stats.completed} of {stats.total}{' '}
            {stats.total === 1 ? 'task' : 'tasks'} done
          </p>
        </div>

        <div className="hidden items-center justify-between px-1 text-[11px] text-slate-500 lg:flex">
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded border border-slate-800 bg-slate-900 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-slate-400">
              N
            </kbd>
            New task
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded border border-slate-800 bg-slate-900 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-slate-400">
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
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:z-30 lg:flex lg:w-64 lg:flex-col">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile & Tablet Collapsible Drawer */}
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
