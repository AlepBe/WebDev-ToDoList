import { FormEvent, useRef, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import {
  CreateTaskPayload,
  Task,
  TaskPriority,
  UpdateTaskPayload,
} from '../../types/task';
import { addDaysToIso, getLocalTodayIso } from '../../utils/date';

interface TaskFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingTask: Task | null;
  defaultPriority?: TaskPriority;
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
  defaultPriority: TaskPriority;
  onClose: () => void;
  onCreate: (payload: CreateTaskPayload) => Promise<Task>;
  onUpdate: (id: number, payload: UpdateTaskPayload) => Promise<Task>;
}

function TaskFormBody({
  editingTask,
  defaultPriority,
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
  const [priority, setPriority] = useState<TaskPriority>(
    editingTask?.priority ?? defaultPriority
  );
  const [dueDate, setDueDate] = useState(editingTask?.dueDate ?? '');
  const [completed, setCompleted] = useState(editingTask?.completed ?? false);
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
          priority,
          dueDate: dueDate ? dueDate : null,
          completed,
        });
      } else {
        await onCreate({
          title: title.trim(),
          description: description.trim(),
          priority,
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
          className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
        >
          {errors.submit}
        </div>
      ) : null}

      {/* Title */}
      <div>
        <label
          htmlFor="task-title"
          className="block text-xs font-semibold text-slate-700"
        >
          Task Title <span className="text-rose-600">*</span>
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
          placeholder="e.g., Finalize SQLite repository queries…"
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? 'task-title-error' : undefined}
          className={`mt-1.5 min-h-[40px] w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:ring-2 focus:outline-hidden ${
            errors.title
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
              : 'border-slate-300 focus:border-indigo-600 focus:ring-indigo-600/15'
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
            className="block text-xs font-semibold text-slate-700"
          >
            Description{' '}
            <span className="font-normal text-slate-400">(Optional)</span>
          </label>
          <span className="font-mono-data text-[11px] text-slate-400">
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
          placeholder="Technical scope, acceptance criteria, or notes…"
          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15 focus:outline-hidden"
        />
        {errors.description ? (
          <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
            {errors.description}
          </p>
        ) : null}
      </div>

      {/* Priority & Due Date Grid */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="task-priority"
            className="block text-xs font-semibold text-slate-700"
          >
            Priority
          </label>
          <select
            id="task-priority"
            name="priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            className="mt-1.5 min-h-[38px] w-full cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 transition-colors focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15 focus:outline-hidden"
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="task-due-date"
              className="block text-xs font-semibold text-slate-700"
            >
              Due Date{' '}
              <span className="font-normal text-slate-400">(Optional)</span>
            </label>
            {dueDate ? (
              <button
                type="button"
                onClick={() => setDueDate('')}
                className="cursor-pointer rounded px-1 text-xs font-medium text-indigo-600 transition-colors hover:text-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-hidden"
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
            className="font-mono-data mt-1.5 min-h-[38px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 transition-colors focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15 focus:outline-hidden"
          />

          {/* Quick Schedule Preset Chips */}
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
                className={`cursor-pointer rounded border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                  dueDate === preset.iso
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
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

      {/* Status selector in Edit Mode */}
      {isEditMode ? (
        <div>
          <label
            htmlFor="task-status"
            className="block text-xs font-semibold text-slate-700"
          >
            Status
          </label>
          <select
            id="task-status"
            name="status"
            value={completed ? 'completed' : 'active'}
            onChange={(e) => setCompleted(e.target.value === 'completed')}
            className="mt-1.5 min-h-[38px] w-full cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 transition-colors focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15 focus:outline-hidden"
          >
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      ) : null}

      {/* Actions */}
      <div className="flex flex-col-reverse justify-end gap-2 border-t border-slate-100 pt-4 sm:flex-row">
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
  defaultPriority = 'Medium',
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
          ? 'Modify task parameters, schedule, priority, or state.'
          : 'Specify the deliverable title, priority tier, and target date.'
      }
    >
      {isOpen ? (
        <TaskFormBody
          key={
            editingTask
              ? `edit-${editingTask.id}`
              : `create-${defaultPriority}`
          }
          editingTask={editingTask}
          defaultPriority={defaultPriority}
          onClose={onClose}
          onCreate={onCreate}
          onUpdate={onUpdate}
        />
      ) : null}
    </Modal>
  );
}
