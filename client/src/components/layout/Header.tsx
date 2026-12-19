import { useEffect, useRef, useState } from 'react';
import {
  ChevronRight,
  Columns3,
  ChevronsDownUp,
  ChevronsUpDown,
  List,
  Menu,
  MoreVertical,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  DashboardStats,
  SidebarNavKey,
  WorkspaceDisplayMode,
} from '../../types/task';
import { Button } from '../ui/Button';

interface HeaderProps {
  activeNav: SidebarNavKey;
  displayMode: WorkspaceDisplayMode;
  onDisplayModeChange: (mode: WorkspaceDisplayMode) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
  stats: DashboardStats;
  showFilterBar: boolean;
  onToggleFilterBar: () => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onExpandAllGroups: () => void;
  onCollapseAllGroups: () => void;
  onOpenMobileMenu: () => void;
  onOpenAddModal: () => void;
  onRequestClearCompleted: () => void;
}

const NAV_BREADCRUMBS: Record<SidebarNavKey, { section: string; title: string }> =
  {
    home: { section: 'Project', title: 'Project' },
    notifications: { section: 'Notifications', title: 'Attention & Deadlines' },
    messages: { section: 'Messages', title: 'Project Updates' },
    calendar: { section: 'Calendar', title: 'Project Schedule' },
    tasks: { section: 'Tasks', title: 'Project' },
    more: { section: 'Workspace', title: 'Project' },
  };

const TEAM_AVATARS = [
  { initials: 'AS', bg: 'bg-tf-coral text-white' },
  { initials: 'AD', bg: 'bg-black text-white' },
  { initials: 'MK', bg: 'bg-tf-lavender text-white' },
  { initials: 'NR', bg: 'bg-emerald-500 text-white' },
];

export function Header({
  activeNav,
  displayMode,
  onDisplayModeChange,
  searchQuery,
  onSearchChange,
  searchInputRef,
  stats,
  showFilterBar,
  onToggleFilterBar,
  hasActiveFilters,
  onResetFilters,
  onExpandAllGroups,
  onCollapseAllGroups,
  onOpenMobileMenu,
  onOpenAddModal,
  onRequestClearCompleted,
}: HeaderProps) {
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isMoreMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        moreMenuRef.current &&
        !moreMenuRef.current.contains(event.target as Node)
      ) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMoreMenuOpen]);

  const { section, title } = NAV_BREADCRUMBS[activeNav];

  const viewTabs: Array<{
    id: WorkspaceDisplayMode;
    label: string;
    icon: typeof Columns3;
  }> = [
    { id: 'board', label: 'Board', icon: Columns3 },
    { id: 'list', label: 'List', icon: List },
    { id: 'timeline', label: 'Timeline', icon: TrendingUp },
  ];

  return (
    <header className="space-y-4">
      {/* Row 0: Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs">
        <span className="font-medium text-neutral-500">Home</span>
        <ChevronRight className="h-3.5 w-3.5 text-neutral-400" aria-hidden="true" />
        <span className="font-semibold text-black">{section}</span>
      </nav>

      {/* Row 1: Page Heading + Team Avatars + Add Task CTA */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/90 text-black shadow-2xs transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-tf-coral focus-visible:outline-hidden lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <h1 className="text-[28px] leading-tight font-semibold tracking-tight text-balance text-black sm:text-[32px]">
            {title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Team / Profile Avatar Cluster */}
          <div
            aria-label="Workspace collaborators"
            className="hidden items-center -space-x-2 sm:flex"
          >
            {TEAM_AVATARS.map((member) => (
              <span
                key={member.initials}
                title={member.initials}
                className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-xs font-semibold shadow-2xs ${member.bg}`}
              >
                {member.initials}
              </span>
            ))}
          </div>

          {stats.completed > 0 ? (
            <Button
              variant="secondary"
              onClick={onRequestClearCompleted}
              leftIcon={
                <Trash2
                  className="h-4 w-4 text-neutral-500"
                  aria-hidden="true"
                />
              }
            >
              Clear Completed ({stats.completed})
            </Button>
          ) : null}

          <Button
            variant="primary"
            onClick={onOpenAddModal}
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          >
            Add Task
          </Button>
        </div>
      </div>

      {/* Row 2: View Switcher (Board / List / Timeline) + Search + Settings & More */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        {/* View Switcher Pills */}
        <div
          role="group"
          aria-label="Display layout"
          className="flex flex-wrap items-center gap-2.5"
        >
          {viewTabs.map((tab) => {
            const Icon = tab.icon;
            const active = displayMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onDisplayModeChange(tab.id)}
                aria-pressed={active}
                className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-tf-coral focus-visible:ring-offset-2 focus-visible:outline-hidden ${
                  active
                    ? 'bg-tf-coral text-white shadow-[0_8px_20px_-6px_rgba(246,123,86,0.6)]'
                    : 'bg-white/90 text-black shadow-[0_4px_14px_-6px_rgba(24,18,43,0.08)] hover:bg-white'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search + Settings + More Options */}
        <div className="flex items-center gap-2.5">
          <div className="group relative flex flex-1 items-center rounded-full border border-white/80 bg-white/80 backdrop-blur-md transition-colors focus-within:border-tf-coral/50 focus-within:bg-white focus-within:ring-2 focus-within:ring-tf-coral/20 md:w-64 lg:w-72">
            <Search
              className="pointer-events-none ml-3.5 h-4 w-4 shrink-0 text-neutral-500 transition-colors group-focus-within:text-tf-coral"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              name="searchTasks"
              autoComplete="off"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search…"
              aria-label="Search tasks"
              className="min-h-[40px] w-full bg-transparent py-2 pr-9 pl-2.5 text-sm text-black placeholder:text-neutral-400 focus:outline-hidden"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search query"
                className="mr-2 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-black focus-visible:ring-2 focus-visible:ring-tf-coral focus-visible:outline-hidden"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          {/* Settings / Filters Toggle Button */}
          <button
            type="button"
            onClick={onToggleFilterBar}
            aria-label="Toggle filter and sort settings"
            aria-expanded={showFilterBar}
            title="Filter & sort settings"
            className={`relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-tf-coral focus-visible:outline-hidden ${
              showFilterBar || hasActiveFilters
                ? 'bg-tf-black text-white shadow-sm'
                : 'bg-white/90 text-black shadow-[0_4px_14px_-6px_rgba(24,18,43,0.1)] hover:bg-white'
            }`}
          >
            <Settings className="h-[18px] w-[18px]" aria-hidden="true" />
            {hasActiveFilters ? (
              <span
                aria-hidden="true"
                className="absolute top-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-tf-coral"
              />
            ) : null}
          </button>

          {/* More Options Menu */}
          <div className="relative" ref={moreMenuRef}>
            <button
              type="button"
              onClick={() => setIsMoreMenuOpen((prev) => !prev)}
              aria-label="More workspace options"
              aria-expanded={isMoreMenuOpen}
              aria-haspopup="menu"
              title="More options"
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/90 text-black shadow-[0_4px_14px_-6px_rgba(24,18,43,0.1)] transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-tf-coral focus-visible:outline-hidden"
            >
              <MoreVertical className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>

            {isMoreMenuOpen ? (
              <div
                role="menu"
                className="tf-animate-in absolute right-0 z-30 mt-2 w-52 rounded-2xl border border-white/80 bg-white/95 p-1.5 shadow-[0_18px_40px_-12px_rgba(24,18,43,0.18)] backdrop-blur-xl"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onExpandAllGroups();
                    setIsMoreMenuOpen(false);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-neutral-700 transition-colors hover:bg-tf-peach-light hover:text-black"
                >
                  <ChevronsUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                  Expand all groups
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onCollapseAllGroups();
                    setIsMoreMenuOpen(false);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-neutral-700 transition-colors hover:bg-tf-peach-light hover:text-black"
                >
                  <ChevronsDownUp className="h-3.5 w-3.5" aria-hidden="true" />
                  Collapse all groups
                </button>
                {hasActiveFilters ? (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onResetFilters();
                      setIsMoreMenuOpen(false);
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-neutral-700 transition-colors hover:bg-tf-lavender-light hover:text-black"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset all filters
                  </button>
                ) : null}
                {stats.completed > 0 ? (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onRequestClearCompleted();
                      setIsMoreMenuOpen(false);
                    }}
                    className="mt-1 flex w-full cursor-pointer items-center gap-2.5 rounded-xl border-t border-neutral-100 px-3 py-2 text-left text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Clear completed ({stats.completed})
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
