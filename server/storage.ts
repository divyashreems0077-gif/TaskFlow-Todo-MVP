import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { CreateTaskInput, Task, TaskCounts, UpdateTaskInput } from './types.ts';

export type StorageMode = 'json-file' | 'vercel-tmp-json';

export function getStorageMode(): StorageMode {
  if (process.env.VERCEL === '1') {
    return 'vercel-tmp-json';
  }
  return 'json-file';
}

function getJsonFilePath(): string {
  if (process.env.VERCEL === '1') {
    return path.resolve('/tmp', 'tasks.json');
  }
  return path.resolve(process.cwd(), 'tasks.json');
}

function normalizeTaskList(raw: unknown): Task[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.filter((item): item is Task => {
    if (!item || typeof item !== 'object') return false;
    const t = item as Record<string, unknown>;
    return (
      typeof t.id === 'string' &&
      typeof t.title === 'string' &&
      typeof t.dueDate === 'string' &&
      (t.priority === 'High' || t.priority === 'Medium' || t.priority === 'Low') &&
      (t.status === 'Pending' || t.status === 'Completed')
    );
  });
}

async function readTasksFromFile(): Promise<Task[]> {
  const filePath = getJsonFilePath();
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    if (!content.trim()) {
      return [];
    }
    const parsed = JSON.parse(content);
    return normalizeTaskList(parsed);
  } catch (error) {
    const err = error as NodeJS.ErrnoException;
    if (err.code === 'ENOENT') {
      await writeTasksToFile([]);
      return [];
    }
    throw error;
  }
}

async function writeTasksToFile(tasks: Task[]): Promise<void> {
  const filePath = getJsonFilePath();
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  const tempPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(tasks, null, 2), 'utf-8');
  await fs.rename(tempPath, filePath);
}

// Serialize file operations in-process to prevent concurrent write race conditions
let operationQueue: Promise<unknown> = Promise.resolve();

function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = operationQueue.then(fn, fn);
  operationQueue = next.catch(() => undefined);
  return next;
}

export function computeCounts(tasks: Task[]): TaskCounts {
  let pending = 0;
  let completed = 0;
  for (const task of tasks) {
    if (task.status === 'Completed') {
      completed += 1;
    } else {
      pending += 1;
    }
  }
  return {
    total: tasks.length,
    pending,
    completed,
  };
}

export async function listTasks(): Promise<Task[]> {
  return readTasksFromFile();
}

export async function createTask(input: CreateTaskInput): Promise<{ task: Task; tasks: Task[] }> {
  return withLock(async () => {
    const tasks = await readTasksFromFile();
    const now = new Date().toISOString();
    const task: Task = {
      id: crypto.randomUUID(),
      title: input.title,
      description: input.description,
      dueDate: input.dueDate,
      priority: input.priority,
      status: 'Pending',
      createdAt: now,
      updatedAt: now,
    };
    const updatedTasks = [task, ...tasks];
    await writeTasksToFile(updatedTasks);
    return { task, tasks: updatedTasks };
  });
}

export async function updateTask(
  id: string,
  input: UpdateTaskInput
): Promise<{ task: Task; tasks: Task[] } | null> {
  return withLock(async () => {
    const tasks = await readTasksFromFile();
    const index = tasks.findIndex((t) => t.id === id);
    if (index === -1) {
      return null;
    }

    const existing = tasks[index];
    const updated: Task = {
      ...existing,
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.dueDate !== undefined ? { dueDate: input.dueDate } : {}),
      ...(input.priority !== undefined ? { priority: input.priority } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      updatedAt: new Date().toISOString(),
    };

    const updatedTasks = [...tasks];
    updatedTasks[index] = updated;
    await writeTasksToFile(updatedTasks);
    return { task: updated, tasks: updatedTasks };
  });
}

export async function deleteTask(id: string): Promise<{ deletedId: string; tasks: Task[] } | null> {
  return withLock(async () => {
    const tasks = await readTasksFromFile();
    const exists = tasks.some((t) => t.id === id);
    if (!exists) {
      return null;
    }
    const updatedTasks = tasks.filter((t) => t.id !== id);
    await writeTasksToFile(updatedTasks);
    return { deletedId: id, tasks: updatedTasks };
  });
}
