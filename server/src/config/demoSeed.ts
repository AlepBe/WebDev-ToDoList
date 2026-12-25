import Database from 'better-sqlite3';
import { TaskPriority, TaskStatus } from '../types/task.types';

const DEMO_SEED_META_KEY = 'vercel_demo_seeded';

interface DemoTaskSeed {
  title: string;
  description: string;
  category: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueOffsetDays: number;
  completed: boolean;
}

const DEMO_TASKS: readonly DemoTaskSeed[] = [
  {
    title: 'Review project brief',
    description: 'Familiarize with project goals, scope, and assignment criteria',
    category: 'Design',
    priority: 'Low',
    status: 'todo',
    dueOffsetDays: 2,
    completed: false,
  },
  {
    title: 'Competitor analysis',
    description: 'Study modern SaaS task management workflows and visual solutions',
    category: 'Research',
    priority: 'Medium',
    status: 'todo',
    dueOffsetDays: 4,
    completed: false,
  },
  {
    title: 'Client & team presentation',
    description: 'Organize and present final version of the interface for review',
    category: 'Design',
    priority: 'High',
    status: 'todo',
    dueOffsetDays: 6,
    completed: false,
  },
  {
    title: 'Frontend layout updates',
    description: 'Maintain responsive frosted cards, filters, and accessibility states',
    category: 'Frontend',
    priority: 'Medium',
    status: 'in_progress',
    dueOffsetDays: 1,
    completed: false,
  },
  {
    title: 'Concept QA review',
    description: 'Audit desktop, tablet, and mobile layouts against design specs',
    category: 'Design',
    priority: 'Medium',
    status: 'on_review',
    dueOffsetDays: -1,
    completed: false,
  },
  {
    title: 'API schema & SQLite sync',
    description: 'Verify parameterized CRUD queries and persistent WAL storage',
    category: 'Backend',
    priority: 'High',
    status: 'completed',
    dueOffsetDays: -3,
    completed: true,
  },
  {
    title: 'Monorepo TypeScript setup',
    description: 'Configure ESLint, Vitest, Supertest, and Vite production build',
    category: 'Frontend',
    priority: 'Low',
    status: 'completed',
    dueOffsetDays: -5,
    completed: true,
  },
];

function formatRelativeIsoDate(offsetDays: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offsetDays);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function seedDemoTasksIfEmpty(db: Database.Database): boolean {
  db.exec(`
    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  const alreadySeeded = db
    .prepare('SELECT value FROM app_meta WHERE key = ?')
    .get(DEMO_SEED_META_KEY) as { value: string } | undefined;

  if (alreadySeeded) {
    return false;
  }

  const countRow = db
    .prepare('SELECT COUNT(*) AS count FROM tasks')
    .get() as { count: number };

  const markSeeded = db.prepare(
    'INSERT OR REPLACE INTO app_meta (key, value) VALUES (?, ?)'
  );

  if (Number(countRow.count ?? 0) > 0) {
    markSeeded.run(DEMO_SEED_META_KEY, '1');
    return false;
  }

  const insertTask = db.prepare(`
    INSERT INTO tasks (title, description, category, priority, status, due_date, completed, created_at, updated_at)
    VALUES (@title, @description, @category, @priority, @status, @dueDate, @completed, @createdAt, @updatedAt)
  `);

  const baseTime = Date.now() - DEMO_TASKS.length * 60_000;

  const runSeed = db.transaction(() => {
    DEMO_TASKS.forEach((task, index) => {
      const timestamp = new Date(baseTime + index * 60_000).toISOString();
      insertTask.run({
        title: task.title,
        description: task.description,
        category: task.category,
        priority: task.priority,
        status: task.status,
        dueDate: formatRelativeIsoDate(task.dueOffsetDays),
        completed: task.completed ? 1 : 0,
        createdAt: timestamp,
        updatedAt: timestamp,
      });
    });

    markSeeded.run(DEMO_SEED_META_KEY, '1');
  });

  runSeed();
  return true;
}
