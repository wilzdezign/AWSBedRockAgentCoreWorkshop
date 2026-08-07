/**
 * API client with runtime base URL resolution.
 *
 * Resolution order (first match wins):
 *   1. ?endpoint= query parameter in the current URL
 *   2. window.__API_BASE_URL__ injected by the host page
 *   3. The page's own origin + /api/v1  (same-origin, no config needed)
 *
 * The resolved base URL is exported so the UI can display it.
 */

declare global {
  interface Window {
    __API_BASE_URL__?: string
  }
}

function resolveBaseUrl(): string {
  // 1. Query parameter override
  const params = new URLSearchParams(window.location.search)
  const fromQuery = params.get('endpoint')
  if (fromQuery) {
    return fromQuery.replace(/\/$/, '')
  }

  // 2. Host-page injected global
  if (window.__API_BASE_URL__) {
    return window.__API_BASE_URL__.replace(/\/$/, '')
  }

  // 3. Same origin (default: page origin + /api/v1)
  return `${window.location.origin}/api/v1`
}

export const BASE_URL = resolveBaseUrl()

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

async function request<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const url = `${BASE_URL}${path}`
  let response: Response

  try {
    response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...init?.headers,
      },
      ...init,
    })
  } catch (err) {
    // Network-level failure (DNS, connection refused, CORS preflight blocked, etc.)
    throw new ApiError(
      0,
      'NETWORK_ERROR',
      `Could not reach ${url}: ${err instanceof Error ? err.message : String(err)}`,
    )
  }

  if (!response.ok) {
    let code = 'UNKNOWN_ERROR'
    let message = `HTTP ${response.status}`
    try {
      const body = await response.json()
      if (body?.error?.code) code = body.error.code
      if (body?.error?.message) message = body.error.message
    } catch {
      // ignore parse failures; use defaults
    }
    throw new ApiError(response.status, code, message)
  }

  return response.json() as Promise<T>
}

export const api = {
  get: <T>(path: string) => request<T>(path),

  post: <T>(path: string, body: unknown) =>
    request<T>(path, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  patch: <T>(path: string, body: unknown) =>
    request<T>(path, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
}
