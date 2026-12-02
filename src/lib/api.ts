const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1').replace(/\/+$/, '');

/** Error body shared by every Laravel API error response. */
export interface ApiErrorBody {
  message?: string;
  errors?: Record<string, string[]>;
  code?: string;
  issues?: Array<{ lineId: string; productId: string; code: string; message: string; available: number | null }>;
}

export class ApiError extends Error {
  readonly status: number;
  readonly body: ApiErrorBody;

  constructor(status: number, body: ApiErrorBody) {
    super(body.message || 'Something went wrong. Please try again later.');
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

export type QueryParams = Record<string, string | number | boolean | null | undefined>;

export interface ApiFetchOptions extends Omit<RequestInit, 'body'> {
  query?: QueryParams;
  json?: unknown;
  /** Endpoints like GET /products/{id} answer 404 with a usable body (`{product: null}`). */
  allowNotFound?: boolean;
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { query, json, allowNotFound, headers, ...init } = options;

  const url = new URL(`${API_URL}${path}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== '' && value !== false) {
      url.searchParams.set(key, String(value));
    }
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        Accept: 'application/json',
        ...(json !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: json !== undefined ? JSON.stringify(json) : undefined,
    });
  } catch {
    throw new ApiError(0, { message: 'Unable to reach the store. Please check your connection and try again.' });
  }

  const body: unknown = await response.json().catch(() => ({}));

  if (response.ok || (allowNotFound && response.status === 404)) {
    return body as T;
  }
  throw new ApiError(response.status, body as ApiErrorBody);
}

/** First validation message for `field` (dot path, e.g. `shippingAddress.email`), else the error's message. */
export function apiErrorMessage(error: unknown, field?: string): string {
  if (error instanceof ApiError) {
    return (field && error.body.errors?.[field]?.[0]) || error.message;
  }
  return error instanceof Error ? error.message : 'Something went wrong. Please try again later.';
}
