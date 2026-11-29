import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import {
  computeCounts,
  createTask,
  deleteTask,
  getStorageMode,
  listTasks,
  updateTask,
} from './storage.ts';
import { validateCreateTask, validateTaskId, validateUpdateTask } from './validation.ts';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  // Handle malformed JSON request bodies cleanly
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'status' in err && (err as { status: number }).status === 400) {
      res.status(400).json({ error: 'Invalid JSON request payload.' });
      return;
    }
    next(err);
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      storage: getStorageMode(),
    });
  });

  app.get('/api/tasks', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const allTasks = await listTasks();
      const counts = computeCounts(allTasks);

      const statusParam = typeof req.query.status === 'string' ? req.query.status.toLowerCase() : 'all';
      const priorityParam =
        typeof req.query.priority === 'string' ? req.query.priority.toLowerCase() : 'all';
      const searchParam =
        typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';

      const filtered = allTasks.filter((task) => {
        if (statusParam === 'pending' && task.status !== 'Pending') return false;
        if (statusParam === 'completed' && task.status !== 'Completed') return false;
        if (priorityParam !== 'all' && task.priority.toLowerCase() !== priorityParam) return false;
        if (searchParam && !task.title.toLowerCase().includes(searchParam)) return false;
        return true;
      });

      res.json({ tasks: filtered, counts });
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/tasks', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validation = validateCreateTask(req.body);
      if (!validation.ok || !validation.data) {
        res.status(400).json({ error: validation.error || 'Invalid task data.' });
        return;
      }

      const { task, tasks } = await createTask(validation.data);
      const counts = computeCounts(tasks);

      res.status(201).json({
        task,
        counts,
        message: 'Task created successfully.',
      });
    } catch (error) {
      next(error);
    }
  });

  async function handleUpdate(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      if (!validateTaskId(id)) {
        res.status(400).json({ error: 'Invalid task ID.' });
        return;
      }

      const validation = validateUpdateTask(req.body);
      if (!validation.ok || !validation.data) {
        res.status(400).json({ error: validation.error || 'Invalid update payload.' });
        return;
      }

      const result = await updateTask(id, validation.data);
      if (!result) {
        res.status(404).json({ error: 'Task not found.' });
        return;
      }

      res.json({
        task: result.task,
        counts: computeCounts(result.tasks),
        message: 'Task updated successfully.',
      });
    } catch (error) {
      next(error);
    }
  }

  app.put('/api/tasks/:id', handleUpdate);
  app.patch('/api/tasks/:id', handleUpdate);

  app.delete('/api/tasks/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      if (!validateTaskId(id)) {
        res.status(400).json({ error: 'Invalid task ID.' });
        return;
      }

      const result = await deleteTask(id);
      if (!result) {
        res.status(404).json({ error: 'Task not found.' });
        return;
      }

      res.json({
        deletedId: result.deletedId,
        counts: computeCounts(result.tasks),
        message: 'Task deleted successfully.',
      });
    } catch (error) {
      next(error);
    }
  });

  // Catch-all for undefined /api/* routes
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  // Global error handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Server error:', err);
    res.status(500).json({ error: 'An unexpected server error occurred. Please try again.' });
  });

  return app;
}
