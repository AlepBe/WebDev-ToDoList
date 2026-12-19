import { Menu, Plus, Trash2 } from 'lucide-react';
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
    heading: 'Welcome back to TaskFlow',
    subtitle: 'Track, prioritize, and complete your tasks from one workspace.',
  },
  active: {
    heading: 'Active Tasks',
    subtitle: 'Focus on tasks currently in progress.',
  },
  completed: {
    heading: 'Completed Tasks',
    subtitle: 'Review finished deliverables and milestones.',
  },
  'high-priority': {
    heading: 'High Priority Focus',
    subtitle: 'Critical active tasks requiring immediate attention.',
  },
  overdue: {
    heading: 'Overdue Tasks',
    subtitle: 'Tasks past their scheduled due date.',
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
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="mt-0.5 cursor-pointer rounded-lg border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div>
            <p className="text-xs font-semibold tracking-wide text-indigo-600 uppercase">
              {formatCurrentDayHeading()}
            </p>
            <h1 className="mt-0.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {heading}
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {completedCount > 0 && (
            <Button
              variant="secondary"
              onClick={onRequestClearCompleted}
              leftIcon={<Trash2 className="h-4 w-4 text-slate-500" />}
            >
              Clear Completed ({completedCount})
            </Button>
          )}

          <Button
            variant="primary"
            onClick={onOpenAddModal}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Add Task
          </Button>
        </div>
      </div>
    </header>
  );
}
