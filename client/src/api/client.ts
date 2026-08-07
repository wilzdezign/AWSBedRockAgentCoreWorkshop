/**
 * Base API client.
 *
 * All calls use relative paths so they resolve against the page's own origin.
 * The backend serves both the static assets and the API from the same process,
 * so same-origin calls need no configuration.
 *
 * The resolved origin is exposed for display in the UI.
 */

import type { ApiError } from '../types'

// Runtime address resolution:
// 1. ?endpoint= query parameter (explicit override)
// 2. window.__API_ORIGIN__ injected by the hosting page
// 3. window.location.origin (same-origin default)
function resolveOrigin(): string {
  const params = new URLSearchParams(window.location.search)
  const override = params.get('endpoint')
  if (override) return override.replace(/\/$/, '')

  const injected = (window as unknown as Record<string, unknown>).__API_ORIGIN__
  if (typeof injected === 'string' && injected) return injected.replace(/\/$/, '')

  return window.location.origin
}

export const API_ORIGIN = resolveOrigin()

export class ApiClientError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message)
    this.name = 'ApiClientError'
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  // Use relative path — resolves against same origin by default
  const url = path.startsWith('/') ? path : `/${path}`

  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  })

  if (!res.ok) {
    let errBody: ApiError = { error: res.statusText, code: 'UNKNOWN' }
    try {
      errBody = (await res.json()) as ApiError
    } catch {
      // ignore parse errors; use defaults above
    }
    throw new ApiClientError(res.status, errBody.code, errBody.error)
  }

  // 204 No Content
  if (res.status === 204) return undefined as T

  return res.json() as Promise<T>
}

export const api = {
  get<T>(path: string): Promise<T> {
    return request<T>(path)
  },
  post<T>(path: string, body: unknown): Promise<T> {
    return request<T>(path, { method: 'POST', body: JSON.stringify(body) })
  },
  patch<T>(path: string, body: unknown): Promise<T> {
    return request<T>(path, { method: 'PATCH', body: JSON.stringify(body) })
  },
}
