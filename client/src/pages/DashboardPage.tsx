import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Header } from '../components/layout/Header';
import { Sidebar } from '../components/layout/Sidebar';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { ToastContainer } from '../components/ui/Toast';
import { StatsCards } from '../features/tasks/StatsCards';
import { TaskFilters } from '../features/tasks/TaskFilters';
import { TaskFormModal } from '../features/tasks/TaskFormModal';
import { TaskList } from '../features/tasks/TaskList';
import { useTasks } from '../hooks/useTasks';
import { useToast } from '../hooks/useToast';
import {
  SidebarNavKey,
  Task,
  TaskPriorityFilter,
  TaskSortOption,
  TaskStatus,
  TaskStatusFilter,
  WorkspaceDisplayMode,
} from '../types/task';
import {
  computeDashboardStats,
  filterAndSortTasks,
} from '../utils/taskFilters';

interface InitialFilterState {
  searchQuery: string;
  statusFilter: TaskStatusFilter;
  priorityFilter: TaskPriorityFilter;
  categoryFilter: string;
  overdueOnly: boolean;
  sortBy: TaskSortOption;
  displayMode: WorkspaceDisplayMode;
}

const VALID_STATUS = new Set<TaskStatusFilter>(['all', 'active', 'completed']);
const VALID_PRIORITIES = new Set<TaskPriorityFilter>([
  'All',
  'Low',
  'Medium',
  'High',
]);
const VALID_SORTS = new Set<TaskSortOption>(['newest', 'oldest', 'dueDate']);
const VALID_MODES = new Set<WorkspaceDisplayMode>([
  'board',
  'list',
  'timeline',
]);

function readInitialUrlState(): InitialFilterState {
  if (typeof window === 'undefined') {
    return {
      searchQuery: '',
      statusFilter: 'all',
      priorityFilter: 'All',
      categoryFilter: 'All',
      overdueOnly: false,
      sortBy: 'newest',
      displayMode: 'list',
    };
  }

  const params = new URLSearchParams(window.location.search);
  const rawStatus = params.get('status') as TaskStatusFilter | null;
  const rawPriority = params.get('priority') as TaskPriorityFilter | null;
  const rawSort = params.get('sort') as TaskSortOption | null;
  const rawMode = params.get('view') as WorkspaceDisplayMode | null;

  return {
    searchQuery: params.get('q') ?? '',
    statusFilter:
      rawStatus && VALID_STATUS.has(rawStatus) ? rawStatus : 'all',
    priorityFilter:
      rawPriority && VALID_PRIORITIES.has(rawPriority) ? rawPriority : 'All',
    categoryFilter: params.get('category') ?? 'All',
    overdueOnly: params.get('overdue') === '1',
    sortBy: rawSort && VALID_SORTS.has(rawSort) ? rawSort : 'newest',
    displayMode: rawMode && VALID_MODES.has(rawMode) ? rawMode : 'list',
  };
}

export function DashboardPage() {
  const { toasts, showToast, dismissToast } = useToast();
  const {
    tasks,
    isLoading,
    error,
    loadTasks,
    addTask,
    editTask,
    toggleTaskCompletion,
    changeTaskStatus,
    removeTask,
    clearCompleted,
  } = useTasks({ onNotify: showToast });

  const searchInputRef = useRef<HTMLInputElement>(null);

  const [initialState] = useState<InitialFilterState>(readInitialUrlState);
  const [activeNav, setActiveNav] = useState<SidebarNavKey>('home');
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showExtendedFilters, setShowExtendedFilters] = useState(false);

  const [searchQuery, setSearchQuery] = useState(initialState.searchQuery);
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>(
    initialState.statusFilter
  );
  const [priorityFilter, setPriorityFilter] = useState<TaskPriorityFilter>(
    initialState.priorityFilter
  );
  const [categoryFilter, setCategoryFilter] = useState<string>(
    initialState.categoryFilter
  );
  const [overdueOnly, setOverdueOnly] = useState(initialState.overdueOnly);
  const [sortBy, setSortBy] = useState<TaskSortOption>(initialState.sortBy);
  const [displayMode, setDisplayMode] = useState<WorkspaceDisplayMode>(
    initialState.displayMode
  );

  const [collapsedGroups, setCollapsedGroups] = useState<
    Record<TaskStatus, boolean>
  >({
    todo: false,
    in_progress: false,
    on_review: false,
    completed: false,
  });

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultFormStatus, setDefaultFormStatus] =
    useState<TaskStatus>('todo');
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isClearCompletedOpen, setIsClearCompletedOpen] = useState(false);
  const [isClearingCompleted, setIsClearingCompleted] = useState(false);

  // Sync filters & display mode to URL query params
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    if (displayMode !== 'list') params.set('view', displayMode);
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (priorityFilter !== 'All') params.set('priority', priorityFilter);
    if (categoryFilter !== 'All') params.set('category', categoryFilter);
    if (overdueOnly) params.set('overdue', '1');
    if (sortBy !== 'newest') params.set('sort', sortBy);
    if (deferredSearchQuery.trim() !== '') {
      params.set('q', deferredSearchQuery.trim());
    }
    const query = params.toString();
    const nextUrl = `${window.location.pathname}${query ? `?${query}` : ''}`;
    window.history.replaceState(null, '', nextUrl);
  }, [
    displayMode,
    statusFilter,
    priorityFilter,
    categoryFilter,
    overdueOnly,
    sortBy,
    deferredSearchQuery,
  ]);

  const stats = useMemo(() => computeDashboardStats(tasks), [tasks]);

  const filteredTasks = useMemo(
    () =>
      filterAndSortTasks(tasks, {
        searchQuery: deferredSearchQuery,
        statusFilter,
        priorityFilter,
        categoryFilter,
        overdueOnly,
        sortBy,
      }),
    [
      tasks,
      deferredSearchQuery,
      statusFilter,
      priorityFilter,
      categoryFilter,
      overdueOnly,
      sortBy,
    ]
  );

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'all' ||
    priorityFilter !== 'All' ||
    categoryFilter !== 'All' ||
    overdueOnly ||
    sortBy !== 'newest';

  const handleSelectSidebarNav = useCallback(
    (nav: SidebarNavKey) => {
      setActiveNav(nav);
      if (nav === 'home') {
        setOverdueOnly(false);
        setStatusFilter('all');
        setDisplayMode('list');
      } else if (nav === 'notifications') {
        if (stats.overdue > 0) {
          setOverdueOnly(true);
          setStatusFilter('active');
          setDisplayMode('list');
        } else {
          setOverdueOnly(false);
          showToast(
            'info',
            'All caught up',
            'No overdue deadlines require attention right now.'
          );
        }
      } else if (nav === 'messages') {
        showToast(
          'info',
          'Workspace Activity',
          `${stats.total} tasks tracked — ${stats.completed} completed, ${stats.active} active.`
        );
      } else if (nav === 'calendar') {
        setOverdueOnly(false);
        setDisplayMode('timeline');
      } else if (nav === 'tasks') {
        setOverdueOnly(false);
        setStatusFilter('active');
        setDisplayMode('list');
      } else if (nav === 'more') {
        setShowExtendedFilters((prev) => !prev);
      }
    },
    [stats.overdue, stats.total, stats.completed, stats.active, showToast]
  );

  const handleQuickStatsFilter = useCallback(
    (next: 'all' | 'active' | 'completed' | 'overdue') => {
      if (next === 'overdue') {
        setOverdueOnly(true);
        setStatusFilter('active');
      } else {
        setOverdueOnly(false);
        setStatusFilter(next);
      }
    },
    []
  );

  const handleResetFilters = useCallback(() => {
    setActiveNav('home');
    setSearchQuery('');
    setStatusFilter('all');
    setPriorityFilter('All');
    setCategoryFilter('All');
    setOverdueOnly(false);
    setSortBy('newest');
  }, []);

  const handleToggleGroup = useCallback((groupStatus: TaskStatus) => {
    setCollapsedGroups((prev) => ({
      ...prev,
      [groupStatus]: !prev[groupStatus],
    }));
  }, []);

  const handleExpandAllGroups = useCallback(() => {
    setCollapsedGroups({
      todo: false,
      in_progress: false,
      on_review: false,
      completed: false,
    });
  }, []);

  const handleCollapseAllGroups = useCallback(() => {
    setCollapsedGroups({
      todo: true,
      in_progress: true,
      on_review: true,
      completed: true,
    });
  }, []);

  const handleOpenAddModal = useCallback(() => {
    setEditingTask(null);
    setDefaultFormStatus('todo');
    setIsFormOpen(true);
  }, []);

  const handleOpenAddWithStatus = useCallback((status: TaskStatus) => {
    setEditingTask(null);
    setDefaultFormStatus(status);
    setIsFormOpen(true);
  }, []);

  const handleOpenEditModal = useCallback((task: Task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  }, []);

  const handleRequestDelete = useCallback((task: Task) => {
    setTaskToDelete(task);
  }, []);

  const handleToggleComplete = useCallback(
    (task: Task) => {
      void toggleTaskCompletion(task);
    },
    [toggleTaskCompletion]
  );

  const handleChangeStatus = useCallback(
    (task: Task, nextStatus: TaskStatus) => {
      void changeTaskStatus(task, nextStatus);
    },
    [changeTaskStatus]
  );

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setIsDeleting(true);
    try {
      await removeTask(taskToDelete);
      setTaskToDelete(null);
    } catch {
      // Error toast handled by useTasks hook
    } finally {
      setIsDeleting(false);
    }
  };

  const handleConfirmClearCompleted = async () => {
    setIsClearingCompleted(true);
    try {
      await clearCompleted();
      setIsClearCompletedOpen(false);
    } catch {
      // Error toast handled by useTasks hook
    } finally {
      setIsClearingCompleted(false);
    }
  };

  return (
    <div className="tf-canvas-gradient min-h-screen text-black">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-black focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:shadow-lg focus:outline-hidden"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex min-h-screen max-w-7xl gap-5 p-3 sm:p-5 lg:gap-6 lg:p-6">
        <Sidebar
          activeNav={activeNav}
          onSelectNav={handleSelectSidebarNav}
          stats={stats}
          isExpandedDesktop={isSidebarExpanded}
          onToggleExpandDesktop={() => setIsSidebarExpanded((prev) => !prev)}
          isOpenMobile={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="min-w-0 flex-1 space-y-5 focus:outline-hidden"
        >
          <Header
            activeNav={activeNav}
            displayMode={displayMode}
            onDisplayModeChange={setDisplayMode}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchInputRef={searchInputRef}
            stats={stats}
            showFilterBar={showExtendedFilters}
            onToggleFilterBar={() => setShowExtendedFilters((prev) => !prev)}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
            onExpandAllGroups={handleExpandAllGroups}
            onCollapseAllGroups={handleCollapseAllGroups}
            onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
            onOpenAddModal={handleOpenAddModal}
            onRequestClearCompleted={() => setIsClearCompletedOpen(true)}
          />

          <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-center">
            <StatsCards
              stats={stats}
              statusFilter={statusFilter}
              overdueOnly={overdueOnly}
              onQuickFilter={handleQuickStatsFilter}
            />

            <TaskFilters
              statusFilter={statusFilter}
              onStatusChange={(next) => {
                setOverdueOnly(false);
                setStatusFilter(next);
              }}
              priorityFilter={priorityFilter}
              onPriorityChange={setPriorityFilter}
              categoryFilter={categoryFilter}
              onCategoryChange={setCategoryFilter}
              sortBy={sortBy}
              onSortChange={setSortBy}
              hasActiveFilters={hasActiveFilters}
              onResetFilters={handleResetFilters}
              isExpanded={showExtendedFilters}
            />
          </div>

          <TaskList
            tasks={filteredTasks}
            totalCount={stats.total}
            displayMode={displayMode}
            collapsedGroups={collapsedGroups}
            onToggleGroup={handleToggleGroup}
            isLoading={isLoading}
            error={error}
            onRetry={() => void loadTasks()}
            onOpenAddModal={handleOpenAddModal}
            onOpenAddWithStatus={handleOpenAddWithStatus}
            onResetFilters={handleResetFilters}
            onToggleComplete={handleToggleComplete}
            onChangeStatus={handleChangeStatus}
            onEdit={handleOpenEditModal}
            onDelete={handleRequestDelete}
          />
        </main>
      </div>

      {/* Add / Edit Task Modal */}
      <TaskFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingTask(null);
        }}
        editingTask={editingTask}
        defaultStatus={defaultFormStatus}
        onCreate={addTask}
        onUpdate={editTask}
      />

      {/* Single Task Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={taskToDelete !== null}
        onClose={() => setTaskToDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
        title="Delete Task"
        message={
          taskToDelete
            ? `Permanently delete “${taskToDelete.title}”? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Task"
        isProcessing={isDeleting}
      />

      {/* Clear All Completed Confirmation Modal */}
      <ConfirmModal
        isOpen={isClearCompletedOpen}
        onClose={() => setIsClearCompletedOpen(false)}
        onConfirm={() => void handleConfirmClearCompleted()}
        title="Clear Completed Tasks"
        message={`Permanently remove all ${stats.completed} completed ${
          stats.completed === 1 ? 'task' : 'tasks'
        }? Active tasks will remain untouched.`}
        confirmLabel="Clear Completed"
        isProcessing={isClearingCompleted}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
