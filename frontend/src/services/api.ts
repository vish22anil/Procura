/**
 * Core API Configuration & Client
 * Base URL dynamically loaded from VITE_API_BASE_URL or fallback to local backend port 8000
 */

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD ? '/api/v1' : 'http://127.0.0.1:8000/api/v1');

const TOKEN_KEY = 'procura_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string | null) =>
  token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY);
export const authHeaders = (): Record<string, string> => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

/** Downloads a protected file and saves it with the given name. */
export async function apiDownload(endpoint: string, filename: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, { headers: authHeaders() });
  if (!response.ok) {
    throw new ApiError(response.status, response.statusText, 'Download failed. Please try again.');
  }
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    message: string,
    public details?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Generic fetch wrapper with standard headers, multipart detection, and timeout handling.
 */
export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const headers = new Headers(options.headers || {});
  
  Object.entries(authHeaders()).forEach(([key, value]) => headers.set(key, value));

  // Only set Content-Type to JSON if body is NOT FormData
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  // 15-second timeout for upload/processing calls
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      signal: options.signal || controller.signal,
    });

    if (!response.ok) {
      let errorDetail: any = null;
      let userFriendlyMessage = `API request failed with HTTP ${response.status}: ${response.statusText}`;

      try {
        errorDetail = await response.json();
        if (errorDetail?.detail) {
          userFriendlyMessage = typeof errorDetail.detail === 'string'
            ? errorDetail.detail
            : errorDetail.detail
                .map((d: { msg: string }) => d.msg.replace(/^Value error, /, ''))
                .join(' ');
        }
      } catch {
        // Fallback status mappings
        if (response.status === 404) {
          userFriendlyMessage = 'Requested procurement record was not found.';
        } else if (response.status === 422) {
          userFriendlyMessage = 'Please review the highlighted fields.';
        } else if (response.status >= 500) {
          userFriendlyMessage = 'Procura encountered an unexpected server error.';
        }
      }

      // An expired session sends the officer back to the login screen
      if (response.status === 401 && getToken() && !endpoint.startsWith('/auth/')) {
        setToken(null);
        window.location.assign('/login');
      }

      throw new ApiError(
        response.status,
        response.statusText,
        userFriendlyMessage,
        errorDetail
      );
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return null as unknown as T;
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    const message =
      error instanceof Error && error.name === 'AbortError'
        ? 'Request timed out waiting for Procura API.'
        : 'Unable to connect to Procura API.';
    throw new ApiError(0, 'NetworkError', message);
  } finally {
    clearTimeout(timeoutId);
  }
}
