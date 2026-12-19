import { FormEvent, useRef, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import {
  CreateTaskPayload,
  resolveTaskCategory,
  resolveTaskStatus,
  TASK_CATEGORIES,
  Task,
  TaskPriority,
  TaskStatus,
  UpdateTaskPayload,
} from '../../types/task';
import { addDaysToIso, getLocalTodayIso } from '../../utils/date';

interface TaskFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingTask: Task | null;
  defaultStatus?: TaskStatus;
  onCreate: (payload: CreateTaskPayload) => Promise<Task>;
  onUpdate: (id: number, payload: UpdateTaskPayload) => Promise<Task>;
}

interface FormErrors {
  title?: string;
  description?: string;
  dueDate?: string;
  submit?: string;
}

interface TaskFormBodyProps {
  editingTask: Task | null;
  defaultStatus: TaskStatus;
  onClose: () => void;
  onCreate: (payload: CreateTaskPayload) => Promise<Task>;
  onUpdate: (id: number, payload: UpdateTaskPayload) => Promise<Task>;
}

function TaskFormBody({
  editingTask,
  defaultStatus,
  onClose,
  onCreate,
  onUpdate,
}: TaskFormBodyProps) {
  const isEditMode = editingTask !== null;
  const titleInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(editingTask?.title ?? '');
  const [description, setDescription] = useState(
    editingTask?.description ?? ''
  );
  const [category, setCategory] = useState<string>(
    editingTask ? resolveTaskCategory(editingTask) : 'Design'
  );
  const [priority, setPriority] = useState<TaskPriority>(
    editingTask?.priority ?? 'Medium'
  );
  const [status, setStatus] = useState<TaskStatus>(
    editingTask ? resolveTaskStatus(editingTask) : defaultStatus
  );
  const [dueDate, setDueDate] = useState(editingTask?.dueDate ?? '');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const todayIso = getLocalTodayIso();
  const tomorrowIso = addDaysToIso(todayIso, 1);
  const nextWeekIso = addDaysToIso(todayIso, 7);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      nextErrors.title = 'Task title is required.';
    } else if (trimmedTitle.length > 200) {
      nextErrors.title = 'Task title must be 200 characters or fewer.';
    }

    if (description.trim().length > 2000) {
      nextErrors.description = 'Description must be 2000 characters or fewer.';
    }

    if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
      nextErrors.dueDate = 'Select a valid date in YYYY-MM-DD format.';
    }

    return nextErrors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (validationErrors.title) {
        titleInputRef.current?.focus();
      }
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      if (isEditMode && editingTask) {
        await onUpdate(editingTask.id, {
          title: title.trim(),
          description: description.trim(),
          category,
          priority,
          status,
          completed: status === 'completed',
          dueDate: dueDate ? dueDate : null,
        });
      } else {
        await onCreate({
          title: title.trim(),
          description: description.trim(),
          category,
          priority,
          status,
          dueDate: dueDate ? dueDate : null,
        });
      }
      onClose();
    } catch (err) {
      setErrors({
        submit:
          err instanceof Error
            ? err.message
            : 'Unable to save task. Check your connection and try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {errors.submit ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
        >
          {errors.submit}
        </div>
      ) : null}

      {/* Title */}
      <div>
        <label
          htmlFor="task-title"
          className="block text-xs font-semibold text-neutral-700"
        >
          Task Title <span className="text-tf-coral">*</span>
        </label>
        <input
          ref={titleInputRef}
          id="task-title"
          name="title"
          type="text"
          autoComplete="off"
          required
          maxLength={200}
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) {
              setErrors((prev) => ({ ...prev, title: undefined }));
            }
          }}
          placeholder="e.g., Review project brief…"
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? 'task-title-error' : undefined}
          className={`mt-1.5 min-h-[42px] w-full rounded-2xl border bg-white px-3.5 py-2 text-sm text-black transition-colors placeholder:text-neutral-400 focus:ring-2 focus:outline-hidden ${
            errors.title
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
              : 'border-neutral-200 focus:border-tf-coral focus:ring-tf-coral/20'
          }`}
        />
        {errors.title ? (
          <p
            id="task-title-error"
            role="alert"
            className="mt-1.5 text-xs font-medium text-rose-600"
          >
            {errors.title}
          </p>
        ) : null}
      </div>

      {/* Description */}
      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="task-description"
            className="block text-xs font-semibold text-neutral-700"
          >
            Description{' '}
            <span className="font-normal text-neutral-400">(Optional)</span>
          </label>
          <span className="text-[11px] text-neutral-400 tabular-nums">
            {description.length}/2000
          </span>
        </div>
        <textarea
          id="task-description"
          name="description"
          rows={3}
          maxLength={2000}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Outline project goals, deliverables, or review notes…"
          className="mt-1.5 w-full rounded-2xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-black transition-colors placeholder:text-neutral-400 focus:border-tf-coral focus:ring-2 focus:ring-tf-coral/20 focus:outline-hidden"
        />
        {errors.description ? (
          <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
            {errors.description}
          </p>
        ) : null}
      </div>

      {/* Category, Priority, Status & Deadline Grid */}
      <div className="grid grid-cols-1 gap-3.5 rounded-[20px] bg-tf-peach-light/45 p-4 sm:grid-cols-2">
        {/* Category */}
        <div>
          <label
            htmlFor="task-category"
            className="block text-xs font-semibold text-neutral-700"
          >
            Category
          </label>
          <select
            id="task-category"
            name="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1.5 min-h-[40px] w-full cursor-pointer rounded-xl border border-white bg-white px-3 py-1.5 text-sm text-black shadow-2xs transition-colors focus:border-tf-coral focus:ring-2 focus:ring-tf-coral/20 focus:outline-hidden"
          >
            {TASK_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Priority */}
        <div>
          <label
            htmlFor="task-priority"
            className="block text-xs font-semibold text-neutral-700"
          >
            Priority
          </label>
          <select
            id="task-priority"
            name="priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            className="mt-1.5 min-h-[40px] w-full cursor-pointer rounded-xl border border-white bg-white px-3 py-1.5 text-sm text-black shadow-2xs transition-colors focus:border-tf-coral focus:ring-2 focus:ring-tf-coral/20 focus:outline-hidden"
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        {/* Status */}
        <div>
          <label
            htmlFor="task-status"
            className="block text-xs font-semibold text-neutral-700"
          >
            Status
          </label>
          <select
            id="task-status"
            name="status"
            value={status}
            onChange={(e) => setStatus(e.target.value as TaskStatus)}
            className="mt-1.5 min-h-[40px] w-full cursor-pointer rounded-xl border border-white bg-white px-3 py-1.5 text-sm text-black shadow-2xs transition-colors focus:border-tf-coral focus:ring-2 focus:ring-tf-coral/20 focus:outline-hidden"
          >
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="on_review">On Review</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {/* Deadline / Due Date */}
        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="task-due-date"
              className="block text-xs font-semibold text-neutral-700"
            >
              Deadline{' '}
              <span className="font-normal text-neutral-400">(Due Date)</span>
            </label>
            {dueDate ? (
              <button
                type="button"
                onClick={() => setDueDate('')}
                className="cursor-pointer rounded px-1 text-xs font-medium text-tf-coral transition-colors hover:text-tf-coral-dark"
              >
                Clear
              </button>
            ) : null}
          </div>
          <input
            id="task-due-date"
            name="dueDate"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="mt-1.5 min-h-[40px] w-full rounded-xl border border-white bg-white px-3 py-1.5 text-xs text-black tabular-nums shadow-2xs transition-colors focus:border-tf-coral focus:ring-2 focus:ring-tf-coral/20 focus:outline-hidden"
          />

          <div className="mt-2 flex flex-wrap gap-1.5">
            {[
              { label: 'Today', iso: todayIso },
              { label: 'Tomorrow', iso: tomorrowIso },
              { label: '+7d', iso: nextWeekIso },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setDueDate(preset.iso)}
                className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                  dueDate === preset.iso
                    ? 'bg-tf-coral text-white'
                    : 'bg-white text-neutral-600 hover:bg-tf-lavender-light hover:text-black'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {errors.dueDate ? (
            <p
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600"
            >
              {errors.dueDate}
            </p>
          ) : null}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col-reverse justify-end gap-2.5 border-t border-neutral-100 pt-4 sm:flex-row">
        <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" isLoading={isSubmitting}>
          {isEditMode ? 'Save Changes' : 'Create Task'}
        </Button>
      </div>
    </form>
  );
}

export function TaskFormModal({
  isOpen,
  onClose,
  editingTask,
  defaultStatus = 'todo',
  onCreate,
  onUpdate,
}: TaskFormModalProps) {
  const isEditMode = editingTask !== null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? 'Edit Task' : 'Add New Task'}
      description={
        isEditMode
          ? 'Update task details, category, deadline, priority, or status.'
          : 'Create a new project task with category, priority, status, and deadline.'
      }
    >
      {isOpen ? (
        <TaskFormBody
          key={
            editingTask ? `edit-${editingTask.id}` : `create-${defaultStatus}`
          }
          editingTask={editingTask}
          defaultStatus={defaultStatus}
          onClose={onClose}
          onCreate={onCreate}
          onUpdate={onUpdate}
        />
      ) : null}
    </Modal>
  );
}
