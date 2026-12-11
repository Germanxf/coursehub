export type UserRole = 'student' | 'teacher';

export type User = {
  id: number;
  email: string;
  role: UserRole;
  createdAt: string;
};

export type Course = {
  id: number;
  title: string;
  level: 'principiante' | 'intermedio' | 'avanzado';
};

export type CoursePage = {
  items: Course[];
  meta: { total: number; page: number; limit: number; totalPages: number };
};

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const apiBase = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000/v1'
).replace(/\/$/, '');
export const apiDocsUrl = `${apiBase.replace(/\/v1$/, '')}/docs`;

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
  token?: string,
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  if (init.body) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(`${apiBase}${path}`, {
      ...init,
      headers,
      signal: init.signal ?? AbortSignal.timeout(10_000),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      throw new ApiError(
        0,
        'La API no respondió a tiempo. Comprueba que esté iniciada e inténtalo de nuevo.',
      );
    }
    throw new ApiError(
      0,
      'No se pudo conectar con CourseHub. Comprueba que la API esté iniciada.',
    );
  }

  const payload =
    response.status === 204
      ? undefined
      : await response.json().catch(() => undefined);
  if (!response.ok) {
    const rawMessage =
      payload && typeof payload === 'object' && 'message' in payload
        ? payload.message
        : undefined;
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(' ')
      : typeof rawMessage === 'string'
        ? rawMessage
        : 'La solicitud no pudo completarse.';
    throw new ApiError(response.status, message);
  }

  return payload as T;
}

export function explainApiError(error: unknown): string {
  if (!(error instanceof ApiError))
    return 'Ocurrió un error inesperado. Intenta de nuevo.';
  if (error.status === 0) return error.message;
  const prefix: Record<number, string> = {
    400: 'Revisa los datos enviados.',
    401: 'Tu sesión no es válida o ha caducado. Inicia sesión de nuevo.',
    403: 'Tu cuenta no tiene permisos para realizar esta acción.',
    404: 'No encontramos el recurso solicitado.',
  };
  return `${prefix[error.status] ?? `Error ${error.status}.`} ${error.message}`.trim();
}

export async function login(email: string, password: string) {
  return apiRequest<{ accessToken: string; user: User }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function getCourses(page = 1) {
  return apiRequest<CoursePage>(
    `/courses?page=${page}&limit=8&sortBy=id&order=ASC`,
  );
}

export async function getCourse(id: string) {
  return apiRequest<Course>(`/courses/${encodeURIComponent(id)}`);
}

export async function createCourse(
  course: Pick<Course, 'title' | 'level'>,
  token: string,
) {
  return apiRequest<Course>(
    '/courses',
    {
      method: 'POST',
      body: JSON.stringify(course),
    },
    token,
  );
}
