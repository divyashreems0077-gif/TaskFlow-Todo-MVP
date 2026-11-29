export type TaskPriority = 'High' | 'Medium' | 'Low';

export type TaskStatus = 'Pending' | 'Completed';

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TaskCounts {
  total: number;
  pending: number;
  completed: number;
}

export interface CreateTaskPayload {
  title: string;
  description: string;
  dueDate: string;
  priority: TaskPriority;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string;
  dueDate?: string;
  priority?: TaskPriority;
  status?: TaskStatus;
}

export type StatusFilter = 'all' | 'pending' | 'completed';
export type PriorityFilter = 'all' | TaskPriority;
export type SortOption = 'dueDate' | 'priority' | 'newest';
