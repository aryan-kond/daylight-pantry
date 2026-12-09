// One place that talks to the backend server.
// The address comes from VITE_API_URL if you set it, otherwise it is the local server.
const BASE_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

/** An error from the server, with a message that is safe to show to the person */
export class ApiError extends Error {
  status: number;
  /** Problems with single fields, like { email: "Enter a valid email address." } */
  fields?: Record<string, string>;

  constructor(message: string, status: number, fields?: Record<string, string>) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

type AuthHandlers = {
  getToken: () => string | null;
  onUnauthorized: () => void;
};

// The auth store registers itself here, so this file does not need to import it
let auth: AuthHandlers = { getToken: () => null, onUnauthorized: () => {} };

export function registerAuthHandlers(handlers: AuthHandlers) {
  auth = handlers;
}

type RequestOptions = {
  method?: 'GET' | 'POST';
  body?: unknown;
};

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body } = options;
  const token = auth.getToken();

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Please check that it is running.', 0);
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // A login that is no longer valid: sign the person out
    if (response.status === 401 && token) auth.onUnauthorized();
    throw new ApiError(
      data?.error ?? 'Something went wrong. Please try again.',
      response.status,
      data?.fields,
    );
  }

  return data as T;
}
