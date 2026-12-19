import { getDatabase } from '../config/database';
import { CreateTaskInput, UpdateTaskInput } from '../schemas/task.schema';
import {
  Task,
  TaskQueryFilters,
  TaskRow,
  TaskStats,
  TaskStatus,
} from '../types/task.types';

function mapRowToTask(row: TaskRow): Task {
  const completed = row.completed === 1;
  const status: TaskStatus =
    row.status &&
    ['todo', 'in_progress', 'on_review', 'completed'].includes(row.status)
      ? row.status
      : completed
        ? 'completed'
        : 'todo';

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category || 'General',
    priority: row.priority,
    status,
    dueDate: row.due_date,
    completed,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class TaskRepository {
  public findAll(filters: TaskQueryFilters = {}): Task[] {
    const db = getDatabase();
    const conditions: string[] = [];
    const params: Record<string, unknown> = {};

    if (filters.status === 'active') {
      conditions.push('completed = 0');
    } else if (filters.status === 'completed') {
      conditions.push('completed = 1');
    } else if (
      filters.status === 'todo' ||
      filters.status === 'in_progress' ||
      filters.status === 'on_review'
    ) {
      conditions.push('status = @status');
      params.status = filters.status;
    }

    if (filters.priority) {
      conditions.push('priority = @priority');
      params.priority = filters.priority;
    }

    if (filters.category && filters.category.trim() !== '') {
      conditions.push('LOWER(category) = LOWER(@category)');
      params.category = filters.category.trim();
    }

    if (filters.search && filters.search.trim() !== '') {
      conditions.push(
        '(LOWER(title) LIKE @search OR LOWER(description) LIKE @search OR LOWER(category) LIKE @search)'
      );
      params.search = `%${filters.search.trim().toLowerCase()}%`;
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    let orderClause = 'ORDER BY created_at DESC, id DESC';
    if (filters.sort === 'oldest') {
      orderClause = 'ORDER BY created_at ASC, id ASC';
    } else if (filters.sort === 'dueDate') {
      orderClause =
        'ORDER BY CASE WHEN due_date IS NULL THEN 1 ELSE 0 END ASC, due_date ASC, id DESC';
    }

    const stmt = db.prepare(`
      SELECT id, title, description, category, priority, status, due_date, completed, created_at, updated_at
      FROM tasks
      ${whereClause}
      ${orderClause}
    `);

    const rows = stmt.all(params) as TaskRow[];
    return rows.map(mapRowToTask);
  }

  public getStats(): TaskStats {
    const db = getDatabase();
    const row = db
      .prepare(
        `
        SELECT
          COUNT(*) AS total,
          COALESCE(SUM(CASE WHEN completed = 0 THEN 1 ELSE 0 END), 0) AS active,
          COALESCE(SUM(CASE WHEN completed = 1 THEN 1 ELSE 0 END), 0) AS completed
        FROM tasks
      `
      )
      .get() as { total: number; active: number; completed: number };

    return {
      total: Number(row.total ?? 0),
      active: Number(row.active ?? 0),
      completed: Number(row.completed ?? 0),
    };
  }

  public findById(id: number): Task | null {
    const db = getDatabase();
    const row = db
      .prepare(
        `
        SELECT id, title, description, category, priority, status, due_date, completed, created_at, updated_at
        FROM tasks
        WHERE id = ?
      `
      )
      .get(id) as TaskRow | undefined;

    return row ? mapRowToTask(row) : null;
  }

  public create(input: CreateTaskInput): Task {
    const db = getDatabase();
    const now = new Date().toISOString();

    let resolvedStatus: TaskStatus = 'todo';
    let resolvedCompleted = false;

    if (input.status !== undefined) {
      resolvedStatus = input.status;
      resolvedCompleted = input.status === 'completed';
    } else if (input.completed === true) {
      resolvedStatus = 'completed';
      resolvedCompleted = true;
    }

    const stmt = db.prepare(`
      INSERT INTO tasks (title, description, category, priority, status, due_date, completed, created_at, updated_at)
      VALUES (@title, @description, @category, @priority, @status, @dueDate, @completed, @createdAt, @updatedAt)
    `);

    const result = stmt.run({
      title: input.title,
      description: input.description ?? '',
      category: input.category ?? 'General',
      priority: input.priority ?? 'Medium',
      status: resolvedStatus,
      dueDate: input.dueDate ?? null,
      completed: resolvedCompleted ? 1 : 0,
      createdAt: now,
      updatedAt: now,
    });

    const created = this.findById(Number(result.lastInsertRowid));
    if (!created) {
      throw new Error('Failed to retrieve newly created task');
    }
    return created;
  }

  public update(id: number, input: UpdateTaskInput): Task | null {
    const existing = this.findById(id);
    if (!existing) {
      return null;
    }

    const db = getDatabase();
    const now = new Date().toISOString();

    const nextTitle = input.title !== undefined ? input.title : existing.title;
    const nextDescription =
      input.description !== undefined ? input.description : existing.description;
    const nextCategory =
      input.category !== undefined ? input.category : existing.category;
    const nextPriority =
      input.priority !== undefined ? input.priority : existing.priority;
    const nextDueDate =
      input.dueDate !== undefined ? input.dueDate : existing.dueDate;

    let nextStatus: TaskStatus = existing.status;
    let nextCompleted: boolean = existing.completed;

    if (input.status !== undefined) {
      nextStatus = input.status;
      nextCompleted = input.status === 'completed';
    } else if (input.completed !== undefined) {
      nextCompleted = input.completed;
      if (input.completed) {
        nextStatus = 'completed';
      } else if (existing.status === 'completed') {
        nextStatus = 'todo';
      }
    }

    db.prepare(
      `
      UPDATE tasks
      SET
        title = @title,
        description = @description,
        category = @category,
        priority = @priority,
        status = @status,
        due_date = @dueDate,
        completed = @completed,
        updated_at = @updatedAt
      WHERE id = @id
    `
    ).run({
      id,
      title: nextTitle,
      description: nextDescription,
      category: nextCategory,
      priority: nextPriority,
      status: nextStatus,
      dueDate: nextDueDate,
      completed: nextCompleted ? 1 : 0,
      updatedAt: now,
    });

    return this.findById(id);
  }

  public delete(id: number): boolean {
    const db = getDatabase();
    const result = db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
    return result.changes > 0;
  }

  public deleteCompleted(): number {
    const db = getDatabase();
    const result = db.prepare('DELETE FROM tasks WHERE completed = 1').run();
    return result.changes;
  }
}

export const taskRepository = new TaskRepository();
