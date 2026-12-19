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

  const renderSidebarContent = (isMobileDrawer: boolean) => (
    <div className="flex h-full flex-col bg-slate-900 text-slate-300">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <CheckSquare className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-white">
              TaskFlow
            </span>
            <span className="block text-[11px] font-medium text-slate-400">
              Smart Task Management
            </span>
          </div>
        </div>

        {isMobileDrawer && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav
        aria-label="Workspace views"
        className="flex-1 space-y-1 overflow-y-auto px-3 py-5"
      >
        <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
          Workspace Views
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
              className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`h-4 w-4 ${
                    isActive
                      ? 'text-white'
                      : item.badgeTone === 'alert'
                        ? 'text-rose-400'
                        : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </span>

              <span
                className={`inline-flex min-w-[24px] items-center justify-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                  isActive
                    ? 'bg-indigo-500 text-white'
                    : item.badgeTone === 'alert'
                      ? 'bg-rose-500/20 text-rose-300'
                      : 'bg-slate-800 text-slate-400'
                }`}
              >
                {item.count}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Completion Progress Summary */}
      <div className="border-t border-slate-800 p-4">
        <div className="rounded-xl bg-slate-800/70 p-4">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-slate-300">Completion Progress</span>
            <span className="font-semibold text-indigo-400">
              {stats.completionPercentage}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Task completion percentage"
            aria-valuenow={stats.completionPercentage}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-700"
          >
            <div
              className="h-full rounded-full bg-indigo-500 transition-all duration-300"
              style={{ width: `${stats.completionPercentage}%` }}
            />
          </div>

          <p className="mt-2 text-xs text-slate-400">
            {stats.completed} of {stats.total}{' '}
            {stats.total === 1 ? 'task' : 'tasks'} completed
          </p>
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
      {isOpenMobile && (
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
      )}
    </>
  );
}
