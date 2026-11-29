
import { getApiBaseUrl } from './config';

const API_BASE = getApiBaseUrl();

interface ApiResponse<T = any> {
  success?: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
  meta?: Record<string, any>;
}

class ApiError extends Error {
  code: string;
  status: number;

  constructor(message: string, code: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

async function request<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${API_BASE.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;

  const headers = new Headers(options.headers);

  const isFormData =
    typeof FormData !== 'undefined' && options.body instanceof FormData;

  if (!headers.has('Content-Type') && !isFormData) {
    headers.set('Content-Type', 'application/json');
  }

  headers.set('Accept', 'application/json');

  const token = getAuthToken();

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;

  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch (error) {
    console.error('API Network Error:', {
      url,
      error,
    });

    throw new Error(
      `Unable to connect to the server. Check your backend URL, server status and CORS configuration. URL: ${url}`
    );
  }

  let data: ApiResponse<T>;

  try {
    const responseText = await response.text();
    data = responseText
      ? JSON.parse(responseText)
      : {};
  } catch {
    throw new ApiError(
      'The server returned an invalid JSON response.',
      'INVALID_RESPONSE',
      response.status
    );
  }

  if (!response.ok || data.success === false) {
    throw new ApiError(
      data.error?.message ||
        `Request failed with status ${response.status}`,
      data.error?.code || 'REQUEST_FAILED',
      response.status
    );
  }

  return data;
}

export const api = {
  get: <T = any>(path: string, options?: RequestInit) =>
    request<T>(path, {
      ...options,
      method: 'GET',
    }),

  post: <T = any>(
    path: string,
    body?: unknown,
    options?: RequestInit
  ) =>
    request<T>(path, {
      ...options,
      method: 'POST',
      body:
        body !== undefined
          ? JSON.stringify(body)
          : undefined,
    }),

  put: <T = any>(
    path: string,
    body?: unknown,
    options?: RequestInit
  ) =>
    request<T>(path, {
      ...options,
      method: 'PUT',
      body:
        body !== undefined
          ? JSON.stringify(body)
          : undefined,
    }),

  delete: <T = any>(path: string, options?: RequestInit) =>
    request<T>(path, {
      ...options,
      method: 'DELETE',
    }),
};

export function setAuthToken(token: string | null) {
  if (typeof localStorage === 'undefined') return;

  if (token) {
    localStorage.setItem('imboni_token', token);
  } else {
    localStorage.removeItem('imboni_token');
  }
}

export function getAuthToken(): string | null {
  if (typeof localStorage === 'undefined') return null;

  return localStorage.getItem('imboni_token');
}

export { ApiError };
export type { ApiResponse };
