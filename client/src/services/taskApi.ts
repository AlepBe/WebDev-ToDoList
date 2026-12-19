import {
  CreateTaskPayload,
  Task,
  UpdateTaskPayload,
} from '../types/task';

interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  message?: string;
}

interface ApiErrorResponse {
  success: false;
  error?: {
    code?: string;
    message?: string;
    details?: Array<{ field: string; message: string }>;
  };
}

export class ApiClientError extends Error {
  public readonly status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
  }
}

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;
const API_BASE_URL = (rawBaseUrl && rawBaseUrl.trim() !== ''
  ? rawBaseUrl.trim()
  : '/api'
).replace(/\/+$/, '');

async function requestJson<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(options.headers ?? {}),
      },
    });
  } catch {
    throw new ApiClientError(
      'Unable to connect to the TaskFlow server. Please check your connection and try again.',
      0
    );
  }

  let body: ApiSuccessResponse<T> | ApiErrorResponse | null = null;
  try {
    body = (await response.json()) as ApiSuccessResponse<T> | ApiErrorResponse;
  } catch {
    if (!response.ok) {
      throw new ApiClientError(
        `Request failed with HTTP status ${response.status}`,
        response.status
      );
    }
  }

  if (!response.ok || !body || body.success === false) {
    const errBody = body as ApiErrorResponse | null;
    const message =
      errBody?.error?.message ??
      `Request failed with HTTP status ${response.status}`;
    throw new ApiClientError(message, response.status);
  }

  return body.data;
}

export const taskApi = {
  async getTasks(): Promise<Task[]> {
    return requestJson<Task[]>('/tasks');
  },

  async getTaskById(id: number): Promise<Task> {
    return requestJson<Task>(`/tasks/${id}`);
  },

  async createTask(payload: CreateTaskPayload): Promise<Task> {
    return requestJson<Task>('/tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async updateTask(id: number, payload: UpdateTaskPayload): Promise<Task> {
    return requestJson<Task>(`/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async deleteTask(id: number): Promise<{ id: number }> {
    return requestJson<{ id: number }>(`/tasks/${id}`, {
      method: 'DELETE',
    });
  },

  async clearCompletedTasks(): Promise<{ deletedCount: number }> {
    return requestJson<{ deletedCount: number }>('/tasks/completed', {
      method: 'DELETE',
    });
  },
};
