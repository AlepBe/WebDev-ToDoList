import {
  Bell,
  Briefcase,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Home,
  MessageSquare,
  MoreHorizontal,
  X,
} from 'lucide-react';
import { DashboardStats, SidebarNavKey } from '../../types/task';

interface SidebarProps {
  activeNav: SidebarNavKey;
  onSelectNav: (nav: SidebarNavKey) => void;
  stats: DashboardStats;
  isExpandedDesktop: boolean;
  onToggleExpandDesktop: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeNav,
  onSelectNav,
  stats,
  isExpandedDesktop,
  onToggleExpandDesktop,
  isOpenMobile,
  onCloseMobile,
}: SidebarProps) {
  const navItems: Array<{
    id: SidebarNavKey;
    label: string;
    icon: typeof Home;
    badge?: number;
  }> = [
    { id: 'home', label: 'Home', icon: Home },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badge: stats.overdue > 0 ? stats.overdue : undefined,
    },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    {
      id: 'tasks',
      label: 'Task Management',
      icon: Briefcase,
      badge: stats.active > 0 ? stats.active : undefined,
    },
    { id: 'more', label: 'More', icon: MoreHorizontal },
  ];

  const handleSelect = (id: SidebarNavKey) => {
    onSelectNav(id);
    onCloseMobile();
  };

  const renderRailContent = (expanded: boolean, isMobileDrawer: boolean) => (
    <div className="tf-sidebar-surface flex h-full flex-col items-center justify-between rounded-[28px] border border-white/80 px-3 py-5 shadow-[0_14px_40px_-14px_rgba(31,20,56,0.08)]">
      {/* Top section: Avatar + Navigation */}
      <div className="flex w-full flex-col items-center gap-6">
        {/* User Profile Avatar */}
        <div
          className={`flex w-full items-center ${
            expanded ? 'justify-between px-1.5' : 'justify-center'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="relative shrink-0">
              <div
                aria-label="User profile Alif Salsabil"
                className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-tf-peach-light via-white to-tf-lavender-light text-sm font-bold text-black shadow-xs"
              >
                AS
              </div>
              <span
                aria-hidden="true"
                className="absolute top-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-tf-coral"
              />
            </div>

            {expanded ? (
              <div className="min-w-0">
                <p
                  translate="no"
                  className="truncate text-sm font-semibold text-black"
                >
                  Alif Salsabil
                </p>
                <p className="truncate text-xs text-neutral-500">TaskFlow Pro</p>
              </div>
            ) : null}
          </div>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-black shadow-2xs transition-colors hover:bg-tf-peach-light hover:text-tf-coral focus-visible:ring-2 focus-visible:ring-tf-coral focus-visible:outline-hidden lg:hidden"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        {/* Circular Icon Navigation Stack */}
        <nav
          aria-label="Primary navigation"
          className="flex w-full flex-col items-center gap-3"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                title={item.label}
                className={`group relative flex cursor-pointer items-center transition-colors focus-visible:ring-2 focus-visible:ring-tf-coral focus-visible:ring-offset-2 focus-visible:outline-hidden ${
                  expanded
                    ? 'w-full justify-between rounded-full px-3.5 py-2.5'
                    : 'h-11 w-11 justify-center rounded-full'
                } ${
                  isActive
                    ? 'bg-tf-coral text-white shadow-[0_10px_22px_-6px_rgba(246,123,86,0.65)]'
                    : 'bg-white/95 text-black shadow-[0_4px_14px_-6px_rgba(24,18,43,0.12)] hover:bg-white hover:text-tf-coral'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-[19px] w-[19px] shrink-0 stroke-[1.9]" aria-hidden="true" />
                  {expanded ? (
                    <span className="text-sm font-medium">{item.label}</span>
                  ) : null}
                </span>

                {item.badge !== undefined ? (
                  expanded ? (
                    <span
                      className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums ${
                        isActive
                          ? 'bg-white/25 text-white'
                          : 'bg-tf-coral text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : (
                    <span
                      aria-hidden="true"
                      className={`absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full border border-white px-1 text-[10px] font-bold tabular-nums ${
                        isActive
                          ? 'bg-black text-white'
                          : 'bg-tf-coral text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Expand / Collapse Toggle */}
      {!isMobileDrawer ? (
        <button
          type="button"
          onClick={onToggleExpandDesktop}
          aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
          title={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
          className="mt-6 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white text-black shadow-[0_4px_14px_-6px_rgba(24,18,43,0.14)] transition-colors hover:bg-tf-peach-light hover:text-tf-coral focus-visible:ring-2 focus-visible:ring-tf-coral focus-visible:outline-hidden"
        >
          {expanded ? (
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      ) : (
        <div className="mt-6 w-full rounded-2xl bg-white/80 p-3.5 text-center">
          <p className="text-xs font-medium text-neutral-500">
            Workspace Progress
          </p>
          <p className="mt-1 text-lg font-bold text-black tabular-nums">
            {stats.completionPercentage}%
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-tf-lavender-light">
            <div
              className="h-full w-full origin-left rounded-full bg-tf-coral transition-transform duration-300"
              style={{
                transform: `scaleX(${Math.min(1, Math.max(0, stats.completionPercentage / 100))})`,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Floating Frosted Sidebar */}
      <aside
        className={`hidden shrink-0 transition-[width] duration-200 lg:sticky lg:top-5 lg:block lg:h-[calc(100vh-2.5rem)] ${
          isExpandedDesktop ? 'lg:w-56' : 'lg:w-[76px]'
        }`}
      >
        {renderRailContent(isExpandedDesktop, false)}
      </aside>

      {/* Mobile & Tablet Collapsible Drawer */}
      {isOpenMobile ? (
        <div className="fixed inset-0 z-40 flex p-3 lg:hidden">
          <div
            className="fixed inset-0 bg-black/25 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="tf-animate-in relative z-50 h-full w-68 max-w-[84vw]">
            {renderRailContent(true, true)}
          </aside>
        </div>
      ) : null}
    </>
  );
}
