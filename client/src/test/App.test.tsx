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
    priority: 'High',
    dueDate: '2026-12-25',
    completed: false,
    createdAt: '2026-12-19T02:00:00.000Z',
    updatedAt: '2026-12-19T02:00:00.000Z',
  },
  {
    id: 2,
    title: 'Configure Tailwind CSS styling',
    description: 'Apply SaaS dashboard color palette and responsive layout',
    priority: 'Medium',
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

  it('renders the task list and dashboard statistics accurately', async () => {
    mockedApi.getTasks.mockResolvedValueOnce(SAMPLE_TASKS);

    render(<App />);

    // Initially shows loading indicator
    expect(screen.getByRole('status', { name: /loading tasks/i })).toBeInTheDocument();

    // Renders loaded tasks
    expect(
      await screen.findByText('Implement Express REST API')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Configure Tailwind CSS styling')
    ).toBeInTheDocument();

    // Verifies dashboard statistics
    expect(screen.getByTestId('stat-total')).toHaveTextContent('2');
    expect(screen.getByTestId('stat-active')).toHaveTextContent('1');
    expect(screen.getByTestId('stat-completed')).toHaveTextContent('1');
  });

  it('displays empty state when no tasks exist and allows creating a task', async () => {
    const user = userEvent.setup();
    mockedApi.getTasks.mockResolvedValueOnce([]);

    const createdTask: Task = {
      id: 10,
      title: 'Write Bahasa Indonesia README',
      description: 'Document installation and REST API usage',
      priority: 'High',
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
      'Write Bahasa Indonesia README'
    );
    await user.type(
      within(dialog).getByLabelText(/description/i),
      'Document installation and REST API usage'
    );
    await user.selectOptions(
      within(dialog).getByLabelText(/priority/i),
      'High'
    );
    await user.type(
      within(dialog).getByLabelText(/due date/i),
      '2026-12-22'
    );

    await user.click(
      within(dialog).getByRole('button', { name: /create task/i })
    );

    expect(mockedApi.createTask).toHaveBeenCalledWith({
      title: 'Write Bahasa Indonesia README',
      description: 'Document installation and REST API usage',
      priority: 'High',
      dueDate: '2026-12-22',
    });

    expect(
      await screen.findByText('Write Bahasa Indonesia README')
    ).toBeInTheDocument();
    expect(screen.getByTestId('stat-total')).toHaveTextContent('1');
  });

  it('shows validation feedback when submitting an empty task title', async () => {
    const user = userEvent.setup();
    mockedApi.getTasks.mockResolvedValueOnce(SAMPLE_TASKS);

    render(<App />);
    await screen.findByText('Implement Express REST API');

    await user.click(screen.getByRole('button', { name: /add task/i }));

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

  it('allows editing an existing task title, priority, and description', async () => {
    const user = userEvent.setup();
    mockedApi.getTasks.mockResolvedValueOnce(SAMPLE_TASKS);

    const updatedTask: Task = {
      ...SAMPLE_TASKS[0],
      title: 'Implement Express & SQLite REST API',
      description: 'Updated backend specification',
      priority: 'Low',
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

    await user.selectOptions(within(dialog).getByLabelText(/priority/i), 'Low');

    await user.click(
      within(dialog).getByRole('button', { name: /save changes/i })
    );

    expect(mockedApi.updateTask).toHaveBeenCalledWith(1, {
      title: 'Implement Express & SQLite REST API',
      description: 'Updated backend specification',
      priority: 'Low',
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

    // Confirmation modal opens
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

    // Filter by Completed status tab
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

    // Switch back to All and filter by High priority
    await user.click(within(statusGroup).getByRole('button', { name: 'All' }));
    await user.selectOptions(
      screen.getByLabelText(/filter by priority/i),
      'High'
    );
    expect(screen.getByText('Implement Express REST API')).toBeInTheDocument();
    expect(
      screen.queryByText('Configure Tailwind CSS styling')
    ).not.toBeInTheDocument();

    // Search for non-existent keyword -> triggers No matching tasks found state
    const searchInput = screen.getByRole('searchbox', { name: /search tasks/i });
    await user.type(searchInput, 'nonexistent-keyword-xyz');

    expect(
      await screen.findByText('No matching tasks found')
    ).toBeInTheDocument();

    // Clear filters restores full task list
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

  it('switches cleanly between Ledger and Board structural views', async () => {
    const user = userEvent.setup();
    mockedApi.getTasks.mockResolvedValueOnce(SAMPLE_TASKS);

    render(<App />);
    await screen.findByText('Implement Express REST API');

    const layoutGroup = screen.getByRole('group', { name: /display layout/i });
    await user.click(
      within(layoutGroup).getByRole('button', { name: /board/i })
    );

    expect(
      screen.getByLabelText('Task priority board')
    ).toBeInTheDocument();
    expect(screen.getByText('Implement Express REST API')).toBeInTheDocument();

    await user.click(
      within(layoutGroup).getByRole('button', { name: /ledger/i })
    );
    expect(screen.getByLabelText('Task list')).toBeInTheDocument();
  });
});
