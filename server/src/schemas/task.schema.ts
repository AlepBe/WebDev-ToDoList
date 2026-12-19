import { z } from 'zod';

export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [yearStr, monthStr, dayStr] = value.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export const taskPrioritySchema = z.enum(['Low', 'Medium', 'High'], {
  errorMap: () => ({ message: 'Priority must be one of: Low, Medium, High' }),
});

export const taskStatusSchema = z.enum(
  ['todo', 'in_progress', 'on_review', 'completed'],
  {
    errorMap: () => ({
      message: 'Status must be one of: todo, in_progress, on_review, completed',
    }),
  }
);

export const taskIdParamSchema = z.object({
  id: z
    .string()
    .regex(/^[1-9]\d*$/, 'Task ID must be a valid positive integer')
    .transform((val) => Number(val)),
});

export const taskQuerySchema = z.object({
  status: z
    .enum(['all', 'active', 'completed', 'todo', 'in_progress', 'on_review'])
    .optional(),
  priority: taskPrioritySchema.optional(),
  category: z.string().trim().max(50).optional(),
  search: z.string().trim().max(200).optional(),
  sort: z.enum(['newest', 'oldest', 'dueDate']).optional(),
});

const createDueDateSchema = z
  .union([z.string(), z.null()])
  .optional()
  .transform((val) => {
    if (val === undefined || val === null) {
      return null;
    }
    const trimmed = val.trim();
    return trimmed === '' ? null : trimmed;
  })
  .refine((val) => val === null || isValidIsoDate(val), {
    message: 'Due date must be a valid date in YYYY-MM-DD format',
  });

const updateDueDateSchema = z
  .union([z.string(), z.null()])
  .optional()
  .transform((val) => {
    if (val === undefined) {
      return undefined;
    }
    if (val === null) {
      return null;
    }
    const trimmed = val.trim();
    return trimmed === '' ? null : trimmed;
  })
  .refine((val) => val === undefined || val === null || isValidIsoDate(val), {
    message: 'Due date must be a valid date in YYYY-MM-DD format',
  });

export const createTaskSchema = z
  .object({
    title: z
      .string({
        required_error: 'Task title is required',
        invalid_type_error: 'Task title must be a string',
      })
      .trim()
      .min(1, 'Task title cannot be empty')
      .max(200, 'Task title must be 200 characters or fewer'),
    description: z
      .union([z.string(), z.null()])
      .optional()
      .transform((val) => (val ? val.trim() : ''))
      .refine((val) => val.length <= 2000, {
        message: 'Description must be 2000 characters or fewer',
      }),
    category: z
      .union([z.string(), z.null()])
      .optional()
      .transform((val) => {
        const trimmed = val ? val.trim() : '';
        return trimmed === '' ? 'General' : trimmed;
      })
      .refine((val) => val.length <= 50, {
        message: 'Category must be 50 characters or fewer',
      }),
    priority: taskPrioritySchema.optional().default('Medium'),
    status: taskStatusSchema.optional(),
    dueDate: createDueDateSchema,
    completed: z
      .boolean({ invalid_type_error: 'Completed status must be a boolean' })
      .optional(),
  })
  .strict();

export const updateTaskSchema = z
  .object({
    title: z
      .string({ invalid_type_error: 'Task title must be a string' })
      .trim()
      .min(1, 'Task title cannot be empty')
      .max(200, 'Task title must be 200 characters or fewer')
      .optional(),
    description: z
      .union([z.string(), z.null()])
      .optional()
      .transform((val) => {
        if (val === undefined) return undefined;
        return val ? val.trim() : '';
      })
      .refine((val) => val === undefined || val.length <= 2000, {
        message: 'Description must be 2000 characters or fewer',
      }),
    category: z
      .union([z.string(), z.null()])
      .optional()
      .transform((val) => {
        if (val === undefined) return undefined;
        const trimmed = val ? val.trim() : '';
        return trimmed === '' ? 'General' : trimmed;
      })
      .refine((val) => val === undefined || val.length <= 50, {
        message: 'Category must be 50 characters or fewer',
      }),
    priority: taskPrioritySchema.optional(),
    status: taskStatusSchema.optional(),
    dueDate: updateDueDateSchema,
    completed: z
      .boolean({ invalid_type_error: 'Completed status must be a boolean' })
      .optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.title !== undefined ||
      data.description !== undefined ||
      data.category !== undefined ||
      data.priority !== undefined ||
      data.status !== undefined ||
      data.dueDate !== undefined ||
      data.completed !== undefined,
    {
      message: 'At least one valid field must be provided to update the task',
    }
  );

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
