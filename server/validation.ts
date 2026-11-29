import type { CreateTaskInput, TaskPriority, TaskStatus, UpdateTaskInput } from './types.ts';

const VALID_PRIORITIES: ReadonlySet<string> = new Set(['High', 'Medium', 'Low']);
const VALID_STATUSES: ReadonlySet<string> = new Set(['Pending', 'Completed']);
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export interface ValidationResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

function isValidCalendarDate(dateStr: string): boolean {
  if (!DATE_PATTERN.test(dateStr)) {
    return false;
  }
  const [yearStr, monthStr, dayStr] = dateStr.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function validateTaskId(id: unknown): id is string {
  return typeof id === 'string' && id.trim().length > 0 && id.length <= 100;
}

export function validateCreateTask(body: unknown): ValidationResult<CreateTaskInput> {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const record = body as Record<string, unknown>;

  if (typeof record.title !== 'string') {
    return { ok: false, error: 'Task title is required.' };
  }
  const title = record.title.trim();
  if (title.length === 0) {
    return { ok: false, error: 'Task title cannot be empty.' };
  }
  if (title.length > 120) {
    return { ok: false, error: 'Task title must be 120 characters or fewer.' };
  }

  let description = '';
  if (record.description !== undefined && record.description !== null) {
    if (typeof record.description !== 'string') {
      return { ok: false, error: 'Task description must be text.' };
    }
    description = record.description.trim();
    if (description.length > 1000) {
      return { ok: false, error: 'Task description must be 1000 characters or fewer.' };
    }
  }

  if (typeof record.dueDate !== 'string' || !isValidCalendarDate(record.dueDate.trim())) {
    return { ok: false, error: 'A valid due date (YYYY-MM-DD) is required.' };
  }
  const dueDate = record.dueDate.trim();

  if (typeof record.priority !== 'string' || !VALID_PRIORITIES.has(record.priority)) {
    return { ok: false, error: 'Priority must be High, Medium, or Low.' };
  }

  return {
    ok: true,
    data: {
      title,
      description,
      dueDate,
      priority: record.priority as TaskPriority,
    },
  };
}

export function validateUpdateTask(body: unknown): ValidationResult<UpdateTaskInput> {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const record = body as Record<string, unknown>;
  const update: UpdateTaskInput = {};
  let hasField = false;

  if (record.title !== undefined) {
    if (typeof record.title !== 'string') {
      return { ok: false, error: 'Task title must be text.' };
    }
    const title = record.title.trim();
    if (title.length === 0) {
      return { ok: false, error: 'Task title cannot be empty.' };
    }
    if (title.length > 120) {
      return { ok: false, error: 'Task title must be 120 characters or fewer.' };
    }
    update.title = title;
    hasField = true;
  }

  if (record.description !== undefined) {
    if (record.description === null) {
      update.description = '';
    } else if (typeof record.description !== 'string') {
      return { ok: false, error: 'Task description must be text.' };
    } else {
      const description = record.description.trim();
      if (description.length > 1000) {
        return { ok: false, error: 'Task description must be 1000 characters or fewer.' };
      }
      update.description = description;
    }
    hasField = true;
  }

  if (record.dueDate !== undefined) {
    if (typeof record.dueDate !== 'string' || !isValidCalendarDate(record.dueDate.trim())) {
      return { ok: false, error: 'Due date must be a valid date (YYYY-MM-DD).' };
    }
    update.dueDate = record.dueDate.trim();
    hasField = true;
  }

  if (record.priority !== undefined) {
    if (typeof record.priority !== 'string' || !VALID_PRIORITIES.has(record.priority)) {
      return { ok: false, error: 'Priority must be High, Medium, or Low.' };
    }
    update.priority = record.priority as TaskPriority;
    hasField = true;
  }

  if (record.status !== undefined) {
    if (typeof record.status !== 'string' || !VALID_STATUSES.has(record.status)) {
      return { ok: false, error: 'Status must be Pending or Completed.' };
    }
    update.status = record.status as TaskStatus;
    hasField = true;
  }

  if (!hasField) {
    return { ok: false, error: 'At least one valid field must be provided to update.' };
  }

  return { ok: true, data: update };
}
