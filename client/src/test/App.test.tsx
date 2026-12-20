import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { taskApi } from '../services/taskApi';
import { Task } from '../types/task';

vi.mock('../services/taskApi', () => ({
  taskApi: {
    getTasks: vi.fn(),
    getTaskById: vi.fn(),
    createTask: vi.fn(),
    updateTask: vi.fn(),
    deleteTask: vi.fn(),
    clearCompletedTasks: vi.fn(),
  },
}));

const mockedApi = vi.mocked(taskApi);

const SAMPLE_TASKS: Task[] = [
  {
    id: 1,
    title: 'Implement Express REST API',
    description: 'Build CRUD endpoints with SQLite and Zod validation',
    category: 'Backend',
    priority: 'High',
    status: 'todo',
    dueDate: '2026-12-25',
    completed: false,
    createdAt: '2026-12-19T02:00:00.000Z',
    updatedAt: '2026-12-19T02:00:00.000Z',
  },
  {
    id: 2,
    title: 'Configure Tailwind CSS styling',
    description: 'Apply peach-to-lavender SaaS dashboard palette and layout',
    category: 'Design',
    priority: 'Medium',
    status: 'completed',
    dueDate: '2026-12-28',
    completed: true,
    createdAt: '2026-12-19T01:00:00.000Z',
    updatedAt: '2026-12-19T01:30:00.000Z',
  },
];

describe('TaskFlow Frontend Application', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders grouped task sections and dashboard statistics accurately', async () => {
    mockedApi.getTasks.mockResolvedValueOnce(SAMPLE_TASKS);

    render(<App />);

    expect(
      screen.getByRole('status', { name: /loading tasks/i })
    ).toBeInTheDocument();

    expect(
      await screen.findByText('Implement Express REST API')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Configure Tailwind CSS styling')
    ).toBeInTheDocument();

    expect(screen.getByTestId('stat-total')).toHaveTextContent('2');
    expect(screen.getByTestId('stat-active')).toHaveTextContent('1');
    expect(screen.getByTestId('stat-completed')).toHaveTextContent('1');
  });

  it('displays empty state when no tasks exist and allows creating a task with category and status', async () => {
    const user = userEvent.setup();
    mockedApi.getTasks.mockResolvedValueOnce([]);

    const createdTask: Task = {
      id: 10,
      title: 'Review project brief',
      description: 'Familiarize with project goals and requirements',
      category: 'Design',
      priority: 'High',
      status: 'in_progress',
      dueDate: '2026-12-22',
      completed: false,
      createdAt: '2026-12-19T03:00:00.000Z',
      updatedAt: '2026-12-19T03:00:00.000Z',
    };
    mockedApi.createTask.mockResolvedValueOnce(createdTask);

    render(<App />);

    expect(await screen.findByText('No tasks yet')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /create first task/i })
    );

    const dialog = screen.getByRole('dialog');
    await user.type(
      within(dialog).getByLabelText(/task title/i),
      'Review project brief'
    );
    await user.type(
      within(dialog).getByLabelText(/description/i),
      'Familiarize with project goals and requirements'
    );
    await user.selectOptions(
      within(dialog).getByLabelText(/category/i),
      'Design'
    );
    await user.selectOptions(
      within(dialog).getByLabelText(/priority/i),
      'High'
    );
    await user.selectOptions(
      within(dialog).getByLabelText(/status/i),
      'in_progress'
    );
    await user.type(
      within(dialog).getByLabelText(/deadline/i),
      '2026-12-22'
    );

    await user.click(
      within(dialog).getByRole('button', { name: /create task/i })
    );

    expect(mockedApi.createTask).toHaveBeenCalledWith({
      title: 'Review project brief',
      description: 'Familiarize with project goals and requirements',
      category: 'Design',
      priority: 'High',
      status: 'in_progress',
      dueDate: '2026-12-22',
    });

    expect(await screen.findByText('Review project brief')).toBeInTheDocument();
    expect(screen.getByTestId('stat-total')).toHaveTextContent('1');
  });

  it('shows validation feedback when submitting an empty task title', async () => {
    const user = userEvent.setup();
    mockedApi.getTasks.mockResolvedValueOnce(SAMPLE_TASKS);

    render(<App />);
    await screen.findByText('Implement Express REST API');

    await user.click(screen.getByRole('button', { name: /^add task$/i }));

    const dialog = screen.getByRole('dialog');
    await user.type(within(dialog).getByLabelText(/task title/i), '   ');
    await user.click(
      within(dialog).getByRole('button', { name: /create task/i })
    );

    expect(
      await within(dialog).findByText('Task title is required.')
    ).toBeInTheDocument();
    expect(mockedApi.createTask).not.toHaveBeenCalled();
  });

  it('allows editing an existing task title, category, priority, status, and description', async () => {
    const user = userEvent.setup();
    mockedApi.getTasks.mockResolvedValueOnce(SAMPLE_TASKS);

    const updatedTask: Task = {
      ...SAMPLE_TASKS[0],
      title: 'Implement Express & SQLite REST API',
      description: 'Updated backend specification',
      category: 'Frontend',
      priority: 'Low',
      status: 'on_review',
      updatedAt: '2026-12-19T04:00:00.000Z',
    };
    mockedApi.updateTask.mockResolvedValueOnce(updatedTask);

    render(<App />);
    await screen.findByText('Implement Express REST API');

    await user.click(
      screen.getByRole('button', {
        name: /edit "implement express rest api"/i,
      })
    );

    const dialog = screen.getByRole('dialog');
    const titleInput = within(dialog).getByLabelText(/task title/i);
    await user.clear(titleInput);
    await user.type(titleInput, 'Implement Express & SQLite REST API');

    const descInput = within(dialog).getByLabelText(/description/i);
    await user.clear(descInput);
    await user.type(descInput, 'Updated backend specification');

    await user.selectOptions(
      within(dialog).getByLabelText(/category/i),
      'Frontend'
    );
    await user.selectOptions(within(dialog).getByLabelText(/priority/i), 'Low');
    await user.selectOptions(
      within(dialog).getByLabelText(/status/i),
      'on_review'
    );

    await user.click(
      within(dialog).getByRole('button', { name: /save changes/i })
    );

    expect(mockedApi.updateTask).toHaveBeenCalledWith(1, {
      title: 'Implement Express & SQLite REST API',
      description: 'Updated backend specification',
      category: 'Frontend',
      priority: 'Low',
      status: 'on_review',
      dueDate: '2026-12-25',
      completed: false,
    });

    expect(
      await screen.findByText('Implement Express & SQLite REST API')
    ).toBeInTheDocument();
  });

  it('toggles task completion status and updates dashboard stats', async () => {
    const user = userEvent.setup();
    mockedApi.getTasks.mockResolvedValueOnce(SAMPLE_TASKS);

    mockedApi.updateTask.mockResolvedValueOnce({
      ...SAMPLE_TASKS[0],
      status: 'completed',
      completed: true,
      updatedAt: '2026-12-19T04:10:00.000Z',
    });

    render(<App />);
    await screen.findByText('Implement Express REST API');

    const checkbox = screen.getByRole('checkbox', {
      name: /mark "implement express rest api" as completed/i,
    });
    await user.click(checkbox);

    expect(mockedApi.updateTask).toHaveBeenCalledWith(1, { completed: true });

    await waitFor(() => {
      expect(screen.getByTestId('stat-completed')).toHaveTextContent('2');
      expect(screen.getByTestId('stat-active')).toHaveTextContent('0');
    });
  });

  it('confirms and deletes a task, updating list and statistics', async () => {
    const user = userEvent.setup();
    mockedApi.getTasks.mockResolvedValueOnce(SAMPLE_TASKS);
    mockedApi.deleteTask.mockResolvedValueOnce({ id: 1 });

    render(<App />);
    await screen.findByText('Implement Express REST API');

    await user.click(
      screen.getByRole('button', {
        name: /delete "implement express rest api"/i,
      })
    );

    const dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByRole('heading', { name: 'Delete Task' })
    ).toBeInTheDocument();

    await user.click(
      within(dialog).getByRole('button', { name: /^delete task$/i })
    );

    expect(mockedApi.deleteTask).toHaveBeenCalledWith(1);

    await waitFor(() => {
      expect(
        screen.queryByText('Implement Express REST API')
      ).not.toBeInTheDocument();
      expect(screen.getByTestId('stat-total')).toHaveTextContent('1');
    });
  });

  it('searches and filters tasks by status and priority, and handles no-match state', async () => {
    const user = userEvent.setup();
    mockedApi.getTasks.mockResolvedValueOnce(SAMPLE_TASKS);

    render(<App />);
    await screen.findByText('Implement Express REST API');

    const statusGroup = screen.getByRole('group', {
      name: /filter by status/i,
    });
    await user.click(
      within(statusGroup).getByRole('button', { name: 'Completed' })
    );

    expect(
      screen.queryByText('Implement Express REST API')
    ).not.toBeInTheDocument();
    expect(
      screen.getByText('Configure Tailwind CSS styling')
    ).toBeInTheDocument();

    await user.click(within(statusGroup).getByRole('button', { name: 'All' }));
    await user.selectOptions(
      screen.getByLabelText(/filter by priority/i),
      'High'
    );
    expect(screen.getByText('Implement Express REST API')).toBeInTheDocument();
    expect(
      screen.queryByText('Configure Tailwind CSS styling')
    ).not.toBeInTheDocument();

    const searchInput = screen.getByRole('searchbox', {
      name: /search tasks/i,
    });
    await user.type(searchInput, 'nonexistent-keyword-xyz');

    expect(
      await screen.findByText('No matching tasks found')
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /clear search & filters/i })
    );
    expect(screen.getByText('Implement Express REST API')).toBeInTheDocument();
    expect(
      screen.getByText('Configure Tailwind CSS styling')
    ).toBeInTheDocument();
  });

  it('displays API error state and retries loading when requested', async () => {
    const user = userEvent.setup();
    mockedApi.getTasks
      .mockRejectedValueOnce(new Error('Database connection failed'))
      .mockResolvedValueOnce(SAMPLE_TASKS);

    render(<App />);

    expect(
      await screen.findByText('Unable to load tasks')
    ).toBeInTheDocument();
    expect(screen.getByText('Database connection failed')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /try again/i }));

    expect(
      await screen.findByText('Implement Express REST API')
    ).toBeInTheDocument();
    expect(mockedApi.getTasks).toHaveBeenCalledTimes(2);
  });

  it('switches cleanly between Board, List, and Timeline views and collapses task groups', async () => {
    const user = userEvent.setup();
    mockedApi.getTasks.mockResolvedValueOnce(SAMPLE_TASKS);

    render(<App />);
    await screen.findByText('Implement Express REST API');

    // Collapse the "To Do" group and confirm task hides
    const todoSection = screen.getByRole('region', { name: /to do tasks/i });
    const collapseBtn = within(todoSection).getByRole('button', {
      name: /^to do/i,
    });
    await user.click(collapseBtn);
    expect(
      screen.queryByText('Implement Express REST API')
    ).not.toBeInTheDocument();

    // Expand back
    await user.click(collapseBtn);
    expect(screen.getByText('Implement Express REST API')).toBeInTheDocument();

    // Switch to Board view
    const layoutGroup = screen.getByRole('group', { name: /display layout/i });
    await user.click(
      within(layoutGroup).getByRole('button', { name: /board/i })
    );
    expect(screen.getByLabelText('Task board view')).toBeInTheDocument();

    // Switch to Timeline view
    await user.click(
      within(layoutGroup).getByRole('button', { name: /timeline/i })
    );
    expect(screen.getByLabelText('Task timeline view')).toBeInTheDocument();

    // Switch back to List view
    await user.click(within(layoutGroup).getByRole('button', { name: /list/i }));
    expect(screen.getByLabelText('Task list')).toBeInTheDocument();
  });

  it('clears all completed tasks after confirmation and updates dashboard stats', async () => {
    const user = userEvent.setup();
    mockedApi.getTasks.mockResolvedValueOnce(SAMPLE_TASKS);
    mockedApi.clearCompletedTasks.mockResolvedValueOnce({ deletedCount: 1 });

    render(<App />);
    await screen.findByText('Configure Tailwind CSS styling');

    await user.click(
      screen.getByRole('button', { name: /clear completed \(1\)/i })
    );

    const dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByRole('heading', { name: 'Clear Completed Tasks' })
    ).toBeInTheDocument();

    await user.click(
      within(dialog).getByRole('button', { name: /^clear completed$/i })
    );

    expect(mockedApi.clearCompletedTasks).toHaveBeenCalledTimes(1);

    await waitFor(() => {
      expect(
        screen.queryByText('Configure Tailwind CSS styling')
      ).not.toBeInTheDocument();
      expect(screen.getByTestId('stat-total')).toHaveTextContent('1');
      expect(screen.getByTestId('stat-completed')).toHaveTextContent('0');
    });
  });

  it('changes task workflow status via the row contextual action menu', async () => {
    const user = userEvent.setup();
    mockedApi.getTasks.mockResolvedValueOnce(SAMPLE_TASKS);
    mockedApi.updateTask.mockResolvedValueOnce({
      ...SAMPLE_TASKS[0],
      status: 'on_review',
      completed: false,
      updatedAt: '2026-12-20T03:00:00.000Z',
    });

    render(<App />);
    await screen.findByText('Implement Express REST API');

    await user.click(
      screen.getByRole('button', {
        name: /more actions for "implement express rest api"/i,
      })
    );

    const menu = screen.getByRole('menu');
    await user.click(within(menu).getByRole('menuitem', { name: /on review/i }));

    expect(mockedApi.updateTask).toHaveBeenCalledWith(1, {
      status: 'on_review',
    });

    await waitFor(() => {
      const reviewSection = screen.getByRole('region', {
        name: /on review tasks/i,
      });
      expect(
        within(reviewSection).getByText('Implement Express REST API')
      ).toBeInTheDocument();
    });
  });

  it('filters tasks by category after opening filter settings', async () => {
    const user = userEvent.setup();
    mockedApi.getTasks.mockResolvedValueOnce(SAMPLE_TASKS);

    render(<App />);
    await screen.findByText('Implement Express REST API');

    await user.click(
      screen.getByRole('button', { name: /toggle filter and sort settings/i })
    );

    const categorySelect = screen.getByLabelText(/filter by category/i);
    await user.selectOptions(categorySelect, 'Backend');

    expect(screen.getByText('Implement Express REST API')).toBeInTheDocument();
    expect(
      screen.queryByText('Configure Tailwind CSS styling')
    ).not.toBeInTheDocument();

    await user.selectOptions(categorySelect, 'Design');
    expect(
      screen.queryByText('Implement Express REST API')
    ).not.toBeInTheDocument();
    expect(
      screen.getByText('Configure Tailwind CSS styling')
    ).toBeInTheDocument();
  });

  it('supports sidebar navigation across Calendar, Task Management, Notifications, and Home', async () => {
    const user = userEvent.setup();
    const tasksWithOverdue: Task[] = [
      ...SAMPLE_TASKS,
      {
        id: 3,
        title: 'Past deadline audit',
        description: 'Review overdue database task',
        category: 'Backend',
        priority: 'High',
        status: 'in_progress',
        dueDate: '2025-01-10',
        completed: false,
        createdAt: '2026-12-19T00:30:00.000Z',
        updatedAt: '2026-12-19T00:30:00.000Z',
      },
    ];
    mockedApi.getTasks.mockResolvedValueOnce(tasksWithOverdue);

    render(<App />);
    await screen.findByText('Past deadline audit');

    const nav = screen.getByRole('navigation', { name: /primary navigation/i });

    // Calendar switches to Timeline view
    await user.click(within(nav).getByRole('button', { name: /^calendar$/i }));
    expect(screen.getByLabelText('Task timeline view')).toBeInTheDocument();

    // Notifications focuses overdue active tasks
    await user.click(
      within(nav).getByRole('button', { name: /^notifications$/i })
    );
    expect(screen.getByLabelText('Task list')).toBeInTheDocument();
    expect(screen.getByText('Past deadline audit')).toBeInTheDocument();
    expect(
      screen.queryByText('Configure Tailwind CSS styling')
    ).not.toBeInTheDocument();

    // Task Management shows active tasks list
    await user.click(
      within(nav).getByRole('button', { name: /^task management$/i })
    );
    expect(screen.getByText('Implement Express REST API')).toBeInTheDocument();
    expect(
      screen.queryByText('Configure Tailwind CSS styling')
    ).not.toBeInTheDocument();

    // Home restores full project view
    await user.click(within(nav).getByRole('button', { name: /^home$/i }));
    expect(
      screen.getByText('Configure Tailwind CSS styling')
    ).toBeInTheDocument();
  });
});
