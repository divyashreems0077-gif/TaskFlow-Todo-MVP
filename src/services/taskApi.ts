import type {
  CreateTaskPayload,
  Task,
  TaskCounts,
  UpdateTaskPayload,
} from '../types/task';

interface TasksListResponse {
  tasks: Task[];
  counts: TaskCounts;
}

interface TaskMutationResponse {
  task: Task;
  counts: TaskCounts;
  message: string;
}

interface TaskDeleteResponse {
  deletedId: string;
  counts: TaskCounts;
  message: string;
}

async function parseJsonResponse<T>(response: Response): Promise<T> {
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new Error('Received an invalid response from the server.');
  }

  if (!response.ok) {
    const errorMessage =
      data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : `Request failed with status ${response.status}.`;
    throw new Error(errorMessage);
  }

  return data as T;
}

export async function fetchTasks(): Promise<TasksListResponse> {
  const response = await fetch('/api/tasks', {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  return parseJsonResponse<TasksListResponse>(response);
}

export async function createTaskApi(payload: CreateTaskPayload): Promise<TaskMutationResponse> {
  const response = await fetch('/api/tasks', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<TaskMutationResponse>(response);
}

export async function updateTaskApi(
  id: string,
  payload: UpdateTaskPayload
): Promise<TaskMutationResponse> {
  const response = await fetch(`/api/tasks/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<TaskMutationResponse>(response);
}

export async function deleteTaskApi(id: string): Promise<TaskDeleteResponse> {
  const response = await fetch(`/api/tasks/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Accept: 'application/json' },
  });
  return parseJsonResponse<TaskDeleteResponse>(response);
}
