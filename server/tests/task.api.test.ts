import fs from 'fs';
import os from 'os';
import path from 'path';
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import app from '../src/app';
import {
  closeDatabase,
  initializeDatabase,
  resolveDbPath,
} from '../src/config/database';

describe('TaskFlow REST API', () => {
  beforeEach(() => {
    process.env.NODE_ENV = 'test';
    initializeDatabase(':memory:');
  });

  afterAll(() => {
    closeDatabase();
  });

  describe('GET /api/health', () => {
    it('returns API health status and security headers', async () => {
      const res = await request(app).get('/api/health');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('ok');
      expect(res.body.data.database).toBe('connected');
      expect(res.headers['x-content-type-options']).toBe('nosniff');
      expect(res.headers['x-frame-options']).toBe('DENY');
    });
  });

  describe('GET /api/tasks', () => {
    it('returns empty array and zeroed stats when no tasks exist', async () => {
      const res = await request(app).get('/api/tasks');

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        success: true,
        data: [],
        meta: {
          total: 0,
          active: 0,
          completed: 0,
        },
      });
    });

    it('returns all tasks with accurate stats and supports query filtering and sorting', async () => {
      await request(app).post('/api/tasks').send({
        title: 'Write unit tests',
        description: 'Cover backend endpoints with Supertest',
        priority: 'High',
        dueDate: '2026-12-20',
      });

      const secondRes = await request(app).post('/api/tasks').send({
        title: 'Prepare deployment guide',
        description: 'Document environment variables',
        priority: 'Low',
        dueDate: '2026-12-28',
      });

      await request(app)
        .patch(`/api/tasks/${secondRes.body.data.id}`)
        .send({ completed: true });

      const allRes = await request(app).get('/api/tasks');
      expect(allRes.status).toBe(200);
      expect(allRes.body.data).toHaveLength(2);
      expect(allRes.body.meta).toEqual({
        total: 2,
        active: 1,
        completed: 1,
      });

      // Filter by status=active
      const activeRes = await request(app).get('/api/tasks?status=active');
      expect(activeRes.status).toBe(200);
      expect(activeRes.body.data).toHaveLength(1);
      expect(activeRes.body.data[0].title).toBe('Write unit tests');

      // Filter by priority=Low
      const lowRes = await request(app).get('/api/tasks?priority=Low');
      expect(lowRes.status).toBe(200);
      expect(lowRes.body.data).toHaveLength(1);
      expect(lowRes.body.data[0].title).toBe('Prepare deployment guide');

      // Search by keyword in description
      const searchRes = await request(app).get('/api/tasks?search=supertest');
      expect(searchRes.status).toBe(200);
      expect(searchRes.body.data).toHaveLength(1);
      expect(searchRes.body.data[0].title).toBe('Write unit tests');

      // Sort by oldest
      const oldestRes = await request(app).get('/api/tasks?sort=oldest');
      expect(oldestRes.status).toBe(200);
      expect(oldestRes.body.data[0].title).toBe('Write unit tests');
    });
  });

  describe('POST /api/tasks', () => {
    it('creates a new task with default status Active and default Medium priority', async () => {
      const res = await request(app).post('/api/tasks').send({
        title: '  Design SQLite schema  ',
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toMatchObject({
        id: 1,
        title: 'Design SQLite schema',
        description: '',
        priority: 'Medium',
        dueDate: null,
        completed: false,
      });
      expect(typeof res.body.data.createdAt).toBe('string');
      expect(typeof res.body.data.updatedAt).toBe('string');
    });

    it('creates a task with full fields including description, priority, and dueDate', async () => {
      const res = await request(app).post('/api/tasks').send({
        title: 'Implement REST endpoints',
        description: 'Build Express routes with Zod validation',
        priority: 'High',
        dueDate: '2026-12-25',
      });

      expect(res.status).toBe(201);
      expect(res.body.data).toMatchObject({
        title: 'Implement REST endpoints',
        description: 'Build Express routes with Zod validation',
        priority: 'High',
        dueDate: '2026-12-25',
        completed: false,
      });
    });

    it('returns 400 for missing or invalid fields', async () => {
      // Missing title
      const missingTitle = await request(app).post('/api/tasks').send({
        description: 'No title given',
      });
      expect(missingTitle.status).toBe(400);
      expect(missingTitle.body.success).toBe(false);
      expect(missingTitle.body.error.code).toBe('VALIDATION_ERROR');

      // Blank whitespace title
      const emptyTitle = await request(app).post('/api/tasks').send({
        title: '    ',
      });
      expect(emptyTitle.status).toBe(400);

      // Invalid priority value
      const badPriority = await request(app).post('/api/tasks').send({
        title: 'Valid title',
        priority: 'Critical',
      });
      expect(badPriority.status).toBe(400);

      // Invalid calendar date (Feb 30)
      const badDate = await request(app).post('/api/tasks').send({
        title: 'Valid title',
        dueDate: '2026-02-30',
      });
      expect(badDate.status).toBe(400);
    });
  });

  describe('GET /api/tasks/:id', () => {
    it('retrieves an existing task by ID', async () => {
      const created = await request(app).post('/api/tasks').send({
        title: 'Review pull request',
        priority: 'High',
      });

      const res = await request(app).get(`/api/tasks/${created.body.data.id}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('Review pull request');
    });

    it('returns 404 when task ID does not exist', async () => {
      const res = await request(app).get('/api/tasks/999');
      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('NOT_FOUND');
    });

    it('returns 400 when task ID format is invalid', async () => {
      const res = await request(app).get('/api/tasks/not-a-number');
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('PATCH /api/tasks/:id', () => {
    it('updates task details, toggles completion without wiping dueDate, and refreshes updatedAt', async () => {
      const created = await request(app).post('/api/tasks').send({
        title: 'Initial title',
        description: 'Initial description',
        priority: 'Low',
        dueDate: '2026-12-30',
      });

      const taskId = created.body.data.id;
      const initialUpdatedAt = created.body.data.updatedAt;

      await new Promise((resolve) => setTimeout(resolve, 10));

      // Toggle completed only -> dueDate must remain preserved
      const toggled = await request(app)
        .patch(`/api/tasks/${taskId}`)
        .send({ completed: true });

      expect(toggled.status).toBe(200);
      expect(toggled.body.data.completed).toBe(true);
      expect(toggled.body.data.dueDate).toBe('2026-12-30');
      expect(toggled.body.data.updatedAt).not.toBe(initialUpdatedAt);

      // Update title, priority, and clear dueDate explicitly
      const edited = await request(app).patch(`/api/tasks/${taskId}`).send({
        title: 'Updated title',
        description: 'Updated description',
        priority: 'High',
        dueDate: null,
      });

      expect(edited.status).toBe(200);
      expect(edited.body.data).toMatchObject({
        id: taskId,
        title: 'Updated title',
        description: 'Updated description',
        priority: 'High',
        dueDate: null,
        completed: true,
      });
    });

    it('persists category and workflow status and synchronizes status with completed checkbox', async () => {
      const created = await request(app).post('/api/tasks').send({
        title: 'Concept development',
        description: 'Prepare 1-3 design options',
        category: 'Design',
        priority: 'High',
        status: 'in_progress',
        dueDate: '2026-12-25',
      });

      expect(created.status).toBe(201);
      expect(created.body.data).toMatchObject({
        category: 'Design',
        status: 'in_progress',
        completed: false,
      });

      const taskId = created.body.data.id;

      // Move to on_review
      const inReview = await request(app)
        .patch(`/api/tasks/${taskId}`)
        .send({ status: 'on_review', category: 'Frontend' });
      expect(inReview.status).toBe(200);
      expect(inReview.body.data).toMatchObject({
        category: 'Frontend',
        status: 'on_review',
        completed: false,
      });

      // Checkbox mark completed syncs status -> completed
      const checked = await request(app)
        .patch(`/api/tasks/${taskId}`)
        .send({ completed: true });
      expect(checked.status).toBe(200);
      expect(checked.body.data).toMatchObject({
        status: 'completed',
        completed: true,
      });

      // Uncheck syncs status back to todo
      const unchecked = await request(app)
        .patch(`/api/tasks/${taskId}`)
        .send({ completed: false });
      expect(unchecked.status).toBe(200);
      expect(unchecked.body.data).toMatchObject({
        status: 'todo',
        completed: false,
      });
    });

    it('returns 400 on empty update payload or invalid field values', async () => {
      const created = await request(app).post('/api/tasks').send({
        title: 'Sample task',
      });

      const emptyPatch = await request(app)
        .patch(`/api/tasks/${created.body.data.id}`)
        .send({});
      expect(emptyPatch.status).toBe(400);

      const invalidCompleted = await request(app)
        .patch(`/api/tasks/${created.body.data.id}`)
        .send({ completed: 'yes' });
      expect(invalidCompleted.status).toBe(400);
    });

    it('returns 404 when updating a non-existent task', async () => {
      const res = await request(app)
        .patch('/api/tasks/4040')
        .send({ title: 'Does not exist' });

      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('NOT_FOUND');
    });
  });

  describe('DELETE /api/tasks/:id and DELETE /api/tasks/completed', () => {
    it('deletes an existing task and returns 404 on subsequent lookup', async () => {
      const created = await request(app).post('/api/tasks').send({
        title: 'Temporary task',
      });
      const taskId = created.body.data.id;

      const delRes = await request(app).delete(`/api/tasks/${taskId}`);
      expect(delRes.status).toBe(200);
      expect(delRes.body.success).toBe(true);
      expect(delRes.body.data.id).toBe(taskId);

      const getRes = await request(app).get(`/api/tasks/${taskId}`);
      expect(getRes.status).toBe(404);
    });

    it('returns 404 when attempting to delete a missing task', async () => {
      const res = await request(app).delete('/api/tasks/8888');
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('NOT_FOUND');
    });

    it('clears all completed tasks while keeping active tasks intact', async () => {
      const t1 = await request(app)
        .post('/api/tasks')
        .send({ title: 'Active task' });
      const t2 = await request(app)
        .post('/api/tasks')
        .send({ title: 'Done task 1', completed: true });
      await request(app)
        .post('/api/tasks')
        .send({ title: 'Done task 2', completed: true });

      expect(t1.status).toBe(201);
      expect(t2.status).toBe(201);

      const clearRes = await request(app).delete('/api/tasks/completed');
      expect(clearRes.status).toBe(200);
      expect(clearRes.body.data.deletedCount).toBe(2);

      const remaining = await request(app).get('/api/tasks');
      expect(remaining.body.data).toHaveLength(1);
      expect(remaining.body.data[0].title).toBe('Active task');
    });
  });

  describe('Persistent SQLite disk storage & malformed requests', () => {
    it('persists tasks across database close and re-initialization on disk', async () => {
      const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'taskflow-test-'));
      const dbFile = path.join(tempDir, 'persist.sqlite');

      try {
        initializeDatabase(dbFile);
        await request(app).post('/api/tasks').send({
          title: 'Persistent SQLite Task',
          priority: 'High',
        });

        // Simulate server restart by closing and reopening the SQLite file
        closeDatabase();
        initializeDatabase(dbFile);

        const res = await request(app).get('/api/tasks');
        expect(res.status).toBe(200);
        expect(res.body.data).toHaveLength(1);
        expect(res.body.data[0].title).toBe('Persistent SQLite Task');
      } finally {
        closeDatabase();
        fs.rmSync(tempDir, { recursive: true, force: true });
      }
    });

    it('handles malformed JSON payloads and unknown routes safely', async () => {
      const badJson = await request(app)
        .post('/api/tasks')
        .set('Content-Type', 'application/json')
        .send('{"title": "unterminated');

      expect(badJson.status).toBe(400);
      expect(badJson.body.error.code).toBe('INVALID_JSON');

      const unknownRoute = await request(app).get('/api/does-not-exist');
      expect(unknownRoute.status).toBe(404);
      expect(unknownRoute.body.error.code).toBe('ROUTE_NOT_FOUND');
    });

    it('allows same-origin Vercel host CORS requests and blocks untrusted origins', async () => {
      const sameOriginRes = await request(app)
        .get('/api/health')
        .set('Host', 'webdev-todolist.vercel.app')
        .set('Origin', 'https://webdev-todolist.vercel.app');
      expect(sameOriginRes.status).toBe(200);

      const blockedRes = await request(app)
        .get('/api/health')
        .set('Host', 'webdev-todolist.vercel.app')
        .set('Origin', 'https://untrusted.example.com');
      expect(blockedRes.status).toBe(400);
    });

    it('resolves relative SQLite path into os.tmpdir() when running on Vercel', () => {
      const prevVercel = process.env.VERCEL;
      try {
        process.env.VERCEL = '1';
        const resolved = resolveDbPath('./data/taskflow.sqlite');
        expect(resolved).toBe(path.join(os.tmpdir(), 'taskflow.sqlite'));
      } finally {
        if (prevVercel === undefined) {
          delete process.env.VERCEL;
        } else {
          process.env.VERCEL = prevVercel;
        }
      }
    });

    it('auto-seeds initial demo tasks once on Vercel empty disk DB without re-seeding after deletion', async () => {
      const prevVercel = process.env.VERCEL;
      const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'taskflow-vercel-'));
      const dbFile = path.join(tempDir, 'vercel-demo.sqlite');

      try {
        process.env.VERCEL = '1';
        initializeDatabase(dbFile);

        const seededRes = await request(app).get('/api/tasks');
        expect(seededRes.status).toBe(200);
        expect(seededRes.body.data).toHaveLength(7);
        expect(seededRes.body.meta).toEqual({
          total: 7,
          active: 5,
          completed: 2,
        });

        const statuses = new Set(
          seededRes.body.data.map((task: { status: string }) => task.status)
        );
        expect(statuses).toEqual(
          new Set(['todo', 'in_progress', 'on_review', 'completed'])
        );

        // Delete every seeded task and ensure re-initializing the same DB does not resurrect them
        for (const task of seededRes.body.data as Array<{ id: number }>) {
          const delRes = await request(app).delete(`/api/tasks/${task.id}`);
          expect(delRes.status).toBe(200);
        }

        closeDatabase();
        initializeDatabase(dbFile);

        const afterDeleteRes = await request(app).get('/api/tasks');
        expect(afterDeleteRes.status).toBe(200);
        expect(afterDeleteRes.body.data).toHaveLength(0);
      } finally {
        if (prevVercel === undefined) {
          delete process.env.VERCEL;
        } else {
          process.env.VERCEL = prevVercel;
        }
        closeDatabase();
        fs.rmSync(tempDir, { recursive: true, force: true });
      }
    });
  });
});
