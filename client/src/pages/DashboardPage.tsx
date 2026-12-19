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
  SidebarView,
  Task,
  TaskPriority,
  TaskPriorityFilter,
  TaskSortOption,
  TaskStatusFilter,
  WorkspaceDisplayMode,
} from '../types/task';
import {
  computeDashboardStats,
  filterAndSortTasks,
} from '../utils/taskFilters';

interface InitialFilterState {
  activeView: SidebarView;
  searchQuery: string;
  statusFilter: TaskStatusFilter;
  priorityFilter: TaskPriorityFilter;
  overdueOnly: boolean;
  sortBy: TaskSortOption;
  displayMode: WorkspaceDisplayMode;
}

const VALID_VIEWS = new Set<SidebarView>([
  'all',
  'active',
  'completed',
  'high-priority',
  'overdue',
]);
const VALID_STATUS = new Set<TaskStatusFilter>(['all', 'active', 'completed']);
const VALID_PRIORITIES = new Set<TaskPriorityFilter>([
  'All',
  'Low',
  'Medium',
  'High',
]);
const VALID_SORTS = new Set<TaskSortOption>(['newest', 'oldest', 'dueDate']);

function readInitialUrlState(): InitialFilterState {
  if (typeof window === 'undefined') {
    return {
      activeView: 'all',
      searchQuery: '',
      statusFilter: 'all',
      priorityFilter: 'All',
      overdueOnly: false,
      sortBy: 'newest',
      displayMode: 'ledger',
    };
  }

  const params = new URLSearchParams(window.location.search);
  const rawView = params.get('view') as SidebarView | null;
  const rawStatus = params.get('status') as TaskStatusFilter | null;
  const rawPriority = params.get('priority') as TaskPriorityFilter | null;
  const rawSort = params.get('sort') as TaskSortOption | null;
  const rawLayout = params.get('layout');

  const activeView = rawView && VALID_VIEWS.has(rawView) ? rawView : 'all';
  const statusFilter =
    rawStatus && VALID_STATUS.has(rawStatus)
      ? rawStatus
      : activeView === 'active' ||
          activeView === 'high-priority' ||
          activeView === 'overdue'
        ? 'active'
        : activeView === 'completed'
          ? 'completed'
          : 'all';
  const priorityFilter =
    rawPriority && VALID_PRIORITIES.has(rawPriority)
      ? rawPriority
      : activeView === 'high-priority'
        ? 'High'
        : 'All';

  return {
    activeView,
    searchQuery: params.get('q') ?? '',
    statusFilter,
    priorityFilter,
    overdueOnly: activeView === 'overdue' || params.get('overdue') === '1',
    sortBy: rawSort && VALID_SORTS.has(rawSort) ? rawSort : 'newest',
    displayMode: rawLayout === 'board' ? 'board' : 'ledger',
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
    removeTask,
    clearCompleted,
  } = useTasks({ onNotify: showToast });

  const searchInputRef = useRef<HTMLInputElement>(null);

  const [initialState] = useState<InitialFilterState>(readInitialUrlState);
  const [activeView, setActiveView] = useState<SidebarView>(
    initialState.activeView
  );
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(initialState.searchQuery);
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>(
    initialState.statusFilter
  );
  const [priorityFilter, setPriorityFilter] = useState<TaskPriorityFilter>(
    initialState.priorityFilter
  );
  const [overdueOnly, setOverdueOnly] = useState(initialState.overdueOnly);
  const [sortBy, setSortBy] = useState<TaskSortOption>(initialState.sortBy);
  const [displayMode, setDisplayMode] = useState<WorkspaceDisplayMode>(
    initialState.displayMode
  );

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultFormPriority, setDefaultFormPriority] =
    useState<TaskPriority>('Medium');
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isClearCompletedOpen, setIsClearCompletedOpen] = useState(false);
  const [isClearingCompleted, setIsClearingCompleted] = useState(false);

  // Sync stateful filters & layout to URL query parameters
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    if (activeView !== 'all') params.set('view', activeView);
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (priorityFilter !== 'All') params.set('priority', priorityFilter);
    if (overdueOnly) params.set('overdue', '1');
    if (sortBy !== 'newest') params.set('sort', sortBy);
    if (displayMode !== 'ledger') params.set('layout', displayMode);
    if (deferredSearchQuery.trim() !== '') {
      params.set('q', deferredSearchQuery.trim());
    }
    const query = params.toString();
    const nextUrl = `${window.location.pathname}${query ? `?${query}` : ''}`;
    window.history.replaceState(null, '', nextUrl);
  }, [
    activeView,
    statusFilter,
    priorityFilter,
    overdueOnly,
    sortBy,
    displayMode,
    deferredSearchQuery,
  ]);

  // Global keyboard shortcuts: 'N' to create task, '/' to focus search
  useEffect(() => {
    const anyModalOpen =
      isFormOpen || taskToDelete !== null || isClearCompletedOpen;
    if (anyModalOpen) return;

    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const tagName = target?.tagName;
      if (
        tagName === 'INPUT' ||
        tagName === 'TEXTAREA' ||
        tagName === 'SELECT' ||
        target?.isContentEditable
      ) {
        return;
      }

      if (event.key === '/') {
        event.preventDefault();
        searchInputRef.current?.focus();
      } else if (event.key === 'n' || event.key === 'N') {
        event.preventDefault();
        setEditingTask(null);
        setDefaultFormPriority('Medium');
        setIsFormOpen(true);
      }
    };

    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      document.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, [isFormOpen, taskToDelete, isClearCompletedOpen]);

  const stats = useMemo(() => computeDashboardStats(tasks), [tasks]);

  const filteredTasks = useMemo(
    () =>
      filterAndSortTasks(tasks, {
        searchQuery: deferredSearchQuery,
        statusFilter,
        priorityFilter,
        overdueOnly,
        sortBy,
      }),
    [
      tasks,
      deferredSearchQuery,
      statusFilter,
      priorityFilter,
      overdueOnly,
      sortBy,
    ]
  );

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'all' ||
    priorityFilter !== 'All' ||
    overdueOnly ||
    sortBy !== 'newest';

  const handleSelectSidebarView = useCallback((view: SidebarView) => {
    setActiveView(view);
    if (view === 'all') {
      setStatusFilter('all');
      setPriorityFilter('All');
      setOverdueOnly(false);
    } else if (view === 'active') {
      setStatusFilter('active');
      setPriorityFilter('All');
      setOverdueOnly(false);
    } else if (view === 'completed') {
      setStatusFilter('completed');
      setPriorityFilter('All');
      setOverdueOnly(false);
    } else if (view === 'high-priority') {
      setStatusFilter('active');
      setPriorityFilter('High');
      setOverdueOnly(false);
    } else if (view === 'overdue') {
      setStatusFilter('active');
      setPriorityFilter('All');
      setOverdueOnly(true);
    }
  }, []);

  const handleQuickFilterPriority = useCallback((priority: TaskPriority) => {
    setOverdueOnly(false);
    setStatusFilter('active');
    setPriorityFilter((current) => {
      const next = current === priority ? 'All' : priority;
      setActiveView(next === 'High' ? 'high-priority' : 'active');
      return next;
    });
  }, []);

  const handleStatusFilterChange = useCallback(
    (nextStatus: TaskStatusFilter) => {
      setStatusFilter(nextStatus);
      setOverdueOnly(false);
      setPriorityFilter((currentPriority) => {
        if (currentPriority === 'All') {
          setActiveView(nextStatus);
        }
        return currentPriority;
      });
    },
    []
  );

  const handlePriorityFilterChange = useCallback(
    (nextPriority: TaskPriorityFilter) => {
      setPriorityFilter(nextPriority);
      if (
        nextPriority === 'High' &&
        statusFilter === 'active' &&
        !overdueOnly
      ) {
        setActiveView('high-priority');
      } else if (nextPriority === 'All' && !overdueOnly) {
        setActiveView(statusFilter);
      }
    },
    [statusFilter, overdueOnly]
  );

  const handleResetFilters = useCallback(() => {
    setActiveView('all');
    setSearchQuery('');
    setStatusFilter('all');
    setPriorityFilter('All');
    setOverdueOnly(false);
    setSortBy('newest');
  }, []);

  const handleOpenAddModal = useCallback(() => {
    setEditingTask(null);
    setDefaultFormPriority('Medium');
    setIsFormOpen(true);
  }, []);

  const handleOpenAddWithPriority = useCallback((priority: TaskPriority) => {
    setEditingTask(null);
    setDefaultFormPriority(priority);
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

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setIsDeleting(true);
    try {
      await removeTask(taskToDelete);
      setTaskToDelete(null);
    } catch {
      // Error toast already shown by hook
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
      // Error toast already shown by hook
    } finally {
      setIsClearingCompleted(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg focus:outline-hidden"
      >
        Skip to main content
      </a>

      <Sidebar
        activeView={activeView}
        onSelectView={handleSelectSidebarView}
        priorityFilter={priorityFilter}
        onQuickFilterPriority={handleQuickFilterPriority}
        stats={stats}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-60">
        <Header
          activeView={activeView}
          stats={stats}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onOpenAddModal={handleOpenAddModal}
          onRequestClearCompleted={() => setIsClearCompletedOpen(true)}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl flex-1 space-y-4 px-4 py-5 focus:outline-hidden sm:px-6 lg:px-8"
        >
          <StatsCards
            stats={stats}
            activeView={activeView}
            onSelectView={handleSelectSidebarView}
          />

          {/* Unified Architectural Workspace Ledger / Board Frame */}
          <section
            aria-label="Tasks workspace"
            className="overflow-hidden rounded-xl border border-slate-200/95 bg-white shadow-2xs"
          >
            <TaskFilters
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              searchInputRef={searchInputRef}
              statusFilter={statusFilter}
              onStatusChange={handleStatusFilterChange}
              priorityFilter={priorityFilter}
              onPriorityChange={handlePriorityFilterChange}
              sortBy={sortBy}
              onSortChange={setSortBy}
              displayMode={displayMode}
              onDisplayModeChange={setDisplayMode}
              hasActiveFilters={hasActiveFilters}
              onResetFilters={handleResetFilters}
            />

            <TaskList
              tasks={filteredTasks}
              totalCount={stats.total}
              displayMode={displayMode}
              isLoading={isLoading}
              error={error}
              onRetry={() => void loadTasks()}
              onOpenAddModal={handleOpenAddModal}
              onOpenAddWithPriority={handleOpenAddWithPriority}
              onResetFilters={handleResetFilters}
              onToggleComplete={handleToggleComplete}
              onEdit={handleOpenEditModal}
              onDelete={handleRequestDelete}
            />
          </section>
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
        defaultPriority={defaultFormPriority}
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
