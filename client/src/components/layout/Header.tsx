import { ChevronRight, Database, Menu, Plus, Trash2 } from 'lucide-react';
import { DashboardStats, SidebarView } from '../../types/task';
import { formatCurrentDayHeading } from '../../utils/date';
import { Button } from '../ui/Button';

interface HeaderProps {
  activeView: SidebarView;
  stats: DashboardStats;
  onOpenMobileMenu: () => void;
  onOpenAddModal: () => void;
  onRequestClearCompleted: () => void;
}

const VIEW_LABELS: Record<SidebarView, string> = {
  all: 'All Tasks',
  active: 'Active Queue',
  completed: 'Completed',
  'high-priority': 'High Priority',
  overdue: 'Overdue',
};

function buildLiveQueueSummary(
  activeView: SidebarView,
  stats: DashboardStats
): string {
  if (stats.total === 0) {
    return 'Queue is empty. Add your first task to start tracking deliverables.';
  }
  if (activeView === 'overdue') {
    return stats.overdue > 0
      ? `${stats.overdue} active ${stats.overdue === 1 ? 'task is' : 'tasks are'} past the scheduled due date.`
      : 'Zero overdue items. Every active task is within schedule.';
  }
  if (activeView === 'high-priority') {
    return stats.highPriorityActive > 0
      ? `${stats.highPriorityActive} high-priority ${stats.highPriorityActive === 1 ? 'deliverable requires' : 'deliverables require'} active focus.`
      : 'No open high-priority tasks remaining.';
  }
  if (activeView === 'completed') {
    return `${stats.completed} of ${stats.total} recorded ${stats.total === 1 ? 'task' : 'tasks'} completed (${stats.completionPercentage}%).`;
  }
  if (stats.active === 0) {
    return `All ${stats.total} tasks completed. Nothing pending in queue.`;
  }
  if (stats.overdue > 0) {
    return `${stats.active} active in queue — ${stats.overdue} past due date and ${stats.onTrackActive} on schedule.`;
  }
  return `${stats.active} active ${stats.active === 1 ? 'task' : 'tasks'} in queue, all within target dates.`;
}

export function Header({
  activeView,
  stats,
  onOpenMobileMenu,
  onOpenAddModal,
  onRequestClearCompleted,
}: HeaderProps) {
  const viewTitle = VIEW_LABELS[activeView];
  const liveSummary = buildLiveQueueSummary(activeView, stats);

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      {/* Top Structural Breadcrumb & Telemetry Bar */}
      <div className="border-b border-slate-100 bg-slate-50/70">
        <div className="mx-auto flex h-9 max-w-6xl items-center justify-between px-4 text-xs sm:px-6 lg:px-8">
          <div className="flex items-center gap-1.5 text-slate-500">
            <span translate="no" className="font-medium text-slate-700">
              TaskFlow
            </span>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span className="font-medium text-slate-900">{viewTitle}</span>
          </div>

          <div className="flex items-center gap-3 text-slate-500">
            <span className="hidden items-center gap-1.5 sm:inline-flex">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-emerald-500"
              />
              <Database className="h-3 w-3 text-slate-400" aria-hidden="true" />
              <span>SQLite Persistent</span>
            </span>
            <span
              aria-hidden="true"
              className="hidden h-3 w-px bg-slate-200 sm:inline-block"
            />
            <span className="font-mono-data text-[11px] text-slate-600">
              {formatCurrentDayHeading()}
            </span>
          </div>
        </div>
      </div>

      {/* Main Workspace Title & Action Cluster */}
      <div className="mx-auto flex max-w-6xl flex-col gap-3.5 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="mt-0.5 cursor-pointer rounded-md border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-hidden lg:hidden"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-balance text-slate-950 sm:text-[22px]">
              {viewTitle}
            </h1>
            <p className="mt-0.5 text-xs text-pretty text-slate-600 sm:text-[13px]">
              {liveSummary}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {stats.completed > 0 ? (
            <Button
              variant="secondary"
              size="md"
              onClick={onRequestClearCompleted}
              leftIcon={
                <Trash2 className="h-4 w-4 text-slate-500" aria-hidden="true" />
              }
            >
              Clear Completed ({stats.completed})
            </Button>
          ) : null}

          <Button
            variant="primary"
            size="md"
            onClick={onOpenAddModal}
            shortcutHint="N"
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          >
            Add Task
          </Button>
        </div>
      </div>
    </header>
  );
}
