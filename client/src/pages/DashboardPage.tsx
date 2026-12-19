import { useMemo, useState } from 'react';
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
  TaskPriorityFilter,
  TaskSortOption,
  TaskStatusFilter,
} from '../types/task';
import {
  computeDashboardStats,
  filterAndSortTasks,
} from '../utils/taskFilters';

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

  // Navigation & filter states
  const [activeView, setActiveView] = useState<SidebarView>('all');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>('all');
  const [priorityFilter, setPriorityFilter] =
    useState<TaskPriorityFilter>('All');
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [sortBy, setSortBy] = useState<TaskSortOption>('newest');

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isClearCompletedOpen, setIsClearCompletedOpen] = useState(false);
  const [isClearingCompleted, setIsClearingCompleted] = useState(false);

  const stats = useMemo(() => computeDashboardStats(tasks), [tasks]);

  const filteredTasks = useMemo(
    () =>
      filterAndSortTasks(tasks, {
        searchQuery,
        statusFilter,
        priorityFilter,
        overdueOnly,
        sortBy,
      }),
    [tasks, searchQuery, statusFilter, priorityFilter, overdueOnly, sortBy]
  );

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'all' ||
    priorityFilter !== 'All' ||
    overdueOnly ||
    sortBy !== 'newest';

  const handleSelectSidebarView = (view: SidebarView) => {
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
  };

  const handleStatusFilterChange = (nextStatus: TaskStatusFilter) => {
    setStatusFilter(nextStatus);
    setOverdueOnly(false);
    if (priorityFilter === 'All') {
      setActiveView(nextStatus);
    }
  };

  const handlePriorityFilterChange = (nextPriority: TaskPriorityFilter) => {
    setPriorityFilter(nextPriority);
    if (nextPriority === 'High' && statusFilter === 'active' && !overdueOnly) {
      setActiveView('high-priority');
    } else if (nextPriority === 'All' && !overdueOnly) {
      setActiveView(statusFilter);
    }
  };

  const handleResetFilters = () => {
    setActiveView('all');
    setSearchQuery('');
    setStatusFilter('all');
    setPriorityFilter('All');
    setOverdueOnly(false);
    setSortBy('newest');
  };

  const handleOpenAddModal = () => {
    setEditingTask(null);
    setIsFormOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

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
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeView={activeView}
        onSelectView={handleSelectSidebarView}
        stats={stats}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Header
          activeView={activeView}
          completedCount={stats.completed}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onOpenAddModal={handleOpenAddModal}
          onRequestClearCompleted={() => setIsClearCompletedOpen(true)}
        />

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          <StatsCards stats={stats} />

          <TaskFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusChange={handleStatusFilterChange}
            priorityFilter={priorityFilter}
            onPriorityChange={handlePriorityFilterChange}
            sortBy={sortBy}
            onSortChange={setSortBy}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
          />

          <TaskList
            tasks={filteredTasks}
            totalCount={stats.total}
            isLoading={isLoading}
            error={error}
            onRetry={() => void loadTasks()}
            onOpenAddModal={handleOpenAddModal}
            onResetFilters={handleResetFilters}
            onToggleComplete={(task) => {
              void toggleTaskCompletion(task);
            }}
            onEdit={handleOpenEditModal}
            onDelete={(task) => setTaskToDelete(task)}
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
            ? `Are you sure you want to permanently delete "${taskToDelete.title}"? This action cannot be undone.`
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
        message={`Are you sure you want to permanently remove all ${stats.completed} completed ${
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
