import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type {
  CreateTaskPayload,
  Task,
  TaskPriority,
  TaskStatus,
  UpdateTaskPayload,
} from '../types/task';

interface TaskFormModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  isSubmitting: boolean;
  onClose: () => void;
  onCreate: (payload: CreateTaskPayload) => Promise<void>;
  onUpdate: (id: string, payload: UpdateTaskPayload) => Promise<void>;
}

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function TaskFormModal({
  isOpen,
  editingTask,
  isSubmitting,
  onClose,
  onCreate,
  onUpdate,
}: TaskFormModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(getTodayDateString());
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [status, setStatus] = useState<TaskStatus>('Pending');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setDueDate(editingTask.dueDate);
      setPriority(editingTask.priority);
      setStatus(editingTask.status);
    } else {
      setTitle('');
      setDescription('');
      setDueDate(getTodayDateString());
      setPriority('Medium');
      setStatus('Pending');
    }
    setFormError('');
  }, [isOpen, editingTask]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const isEditing = Boolean(editingTask);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setFormError('Please enter a task title.');
      return;
    }
    if (trimmedTitle.length > 120) {
      setFormError('Task title must be 120 characters or fewer.');
      return;
    }
    if (!dueDate) {
      setFormError('Please select a due date.');
      return;
    }

    setFormError('');

    if (editingTask) {
      await onUpdate(editingTask.id, {
        title: trimmedTitle,
        description: description.trim(),
        dueDate,
        priority,
        status,
      });
    } else {
      await onCreate({
        title: trimmedTitle,
        description: description.trim(),
        dueDate,
        priority,
      });
    }
  }

  const priorities: TaskPriority[] = ['High', 'Medium', 'Low'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/40"
        onClick={() => !isSubmitting && onClose()}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 id="task-modal-title" className="font-display text-lg font-semibold text-slate-900">
            {isEditing ? 'Edit Task' : 'Create New Task'}
          </h2>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5" noValidate>
          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
            >
              {formError}
            </div>
          )}

          <div>
            <label htmlFor="task-title" className="block text-sm font-medium text-slate-700">
              Task Title <span className="text-red-600">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              required
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Submit Database Systems Assignment"
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              autoFocus
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="task-description" className="block text-sm font-medium text-slate-700">
                Description
              </label>
              <span className="font-mono text-xs tabular-nums text-slate-400">
                {description.length}/1000
              </span>
            </div>
            <textarea
              id="task-description"
              rows={3}
              maxLength={1000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add notes, links, or checklist details..."
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="task-due-date" className="block text-sm font-medium text-slate-700">
                Due Date <span className="text-red-600">*</span>
              </label>
              <input
                id="task-due-date"
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-700">
                Priority <span className="text-red-600">*</span>
              </span>
              <div
                role="radiogroup"
                aria-label="Task priority"
                className="mt-1.5 grid grid-cols-3 gap-1.5 rounded-lg border border-slate-200 bg-slate-100 p-1"
              >
                {priorities.map((level) => {
                  const selected = priority === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setPriority(level)}
                      className={`h-8 rounded-md text-xs font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        selected
                          ? level === 'High'
                            ? 'bg-white text-red-700 shadow-xs font-semibold'
                            : level === 'Medium'
                            ? 'bg-white text-amber-700 shadow-xs font-semibold'
                            : 'bg-white text-blue-700 shadow-xs font-semibold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {isEditing && (
            <div>
              <span className="block text-sm font-medium text-slate-700">Status</span>
              <div
                role="radiogroup"
                aria-label="Task status"
                className="mt-1.5 grid grid-cols-2 gap-1.5 rounded-lg border border-slate-200 bg-slate-100 p-1"
              >
                {(['Pending', 'Completed'] as TaskStatus[]).map((itemStatus) => {
                  const selected = status === itemStatus;
                  return (
                    <button
                      key={itemStatus}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setStatus(itemStatus)}
                      className={`h-8 rounded-md text-xs font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        selected
                          ? itemStatus === 'Completed'
                            ? 'bg-white text-emerald-700 shadow-xs font-semibold'
                            : 'bg-white text-violet-700 shadow-xs font-semibold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {itemStatus}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-10 items-center justify-center rounded-lg bg-blue-600 px-5 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {isSubmitting
                ? isEditing
                  ? 'Saving...'
                  : 'Creating...'
                : isEditing
                ? 'Save Changes'
                : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
