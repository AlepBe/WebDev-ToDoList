import { CalendarDays, Menu, Plus, Trash2 } from 'lucide-react';
import { SidebarView } from '../../types/task';
import { formatCurrentDayHeading } from '../../utils/date';
import { Button } from '../ui/Button';

interface HeaderProps {
  activeView: SidebarView;
  completedCount: number;
  onOpenMobileMenu: () => void;
  onOpenAddModal: () => void;
  onRequestClearCompleted: () => void;
}

const VIEW_TITLES: Record<SidebarView, { heading: string; subtitle: string }> = {
  all: {
    heading: 'Task Overview',
    subtitle: 'Plan, prioritize, and track daily deliverables in one workspace.',
  },
  active: {
    heading: 'Active Tasks',
    subtitle: 'Work currently in progress across all priority levels.',
  },
  completed: {
    heading: 'Completed Tasks',
    subtitle: 'Finished deliverables and recorded milestones.',
  },
  'high-priority': {
    heading: 'High Priority',
    subtitle: 'Critical active work requiring immediate focus.',
  },
  overdue: {
    heading: 'Overdue Tasks',
    subtitle: 'Active items past their scheduled due date.',
  },
};

export function Header({
  activeView,
  completedCount,
  onOpenMobileMenu,
  onOpenAddModal,
  onRequestClearCompleted,
}: HeaderProps) {
  const { heading, subtitle } = VIEW_TITLES[activeView];

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="mt-0.5 cursor-pointer rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-hidden lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h1 className="text-xl font-bold tracking-tight text-balance text-slate-900 sm:text-2xl">
                {heading}
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                <CalendarDays
                  className="h-3.5 w-3.5 text-slate-400"
                  aria-hidden="true"
                />
                {formatCurrentDayHeading()}
              </span>
            </div>
            <p className="mt-0.5 text-sm text-pretty text-slate-500">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {completedCount > 0 ? (
            <Button
              variant="secondary"
              onClick={onRequestClearCompleted}
              leftIcon={
                <Trash2 className="h-4 w-4 text-slate-500" aria-hidden="true" />
              }
            >
              Clear Completed ({completedCount})
            </Button>
          ) : null}

          <Button
            variant="primary"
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
