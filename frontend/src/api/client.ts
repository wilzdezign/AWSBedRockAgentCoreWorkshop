/**
 * API client with runtime backend address resolution.
 *
 * Resolution order (first that exists wins):
 *   1. ?endpoint=<url> query parameter
 *   2. window.__API_BASE__ global injected by the host page
 *   3. window.location.origin  (same-origin default — works when the backend
 *      serves this page from the same process)
 */

declare global {
  interface Window {
    __API_BASE__?: string
  }
}

function resolveBase(): string {
  // 1. query parameter
  const params = new URLSearchParams(window.location.search)
  const qp = params.get('endpoint')
  if (qp) return qp.replace(/\/$/, '')

  // 2. host-page-injected global
  if (window.__API_BASE__) return window.__API_BASE__.replace(/\/$/, '')

  // 3. same origin
  return window.location.origin
}

export function getApiBase(): string {
  return resolveBase()
}

// ─── helpers ────────────────────────────────────────────────────────────────

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const base = resolveBase()
  const url = `${base}${path}`

  const init: RequestInit = {
    method,
    headers: { 'Content-Type': 'application/json' },
  }
  if (body !== undefined) {
    init.body = JSON.stringify(body)
  }

  const res = await fetch(url, init)

  const text = await res.text()
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    throw new Error(`Non-JSON response from ${url}: ${text.slice(0, 200)}`)
  }

  if (!res.ok) {
    const err = json as { error?: string }
    throw new ApiError(err.error ?? `HTTP ${res.status}`, res.status)
  }

  return json as T
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

// ─── issue endpoints ─────────────────────────────────────────────────────────

import type { Comment, Issue, IssueStatus, Summary } from '@/types'

export async function createIssue(
  title: string,
  description: string,
): Promise<Issue> {
  return request<Issue>('POST', '/api/v1/issues', { title, description })
}

export async function listIssues(status?: IssueStatus): Promise<Issue[]> {
  const qs = status ? `?status=${encodeURIComponent(status)}` : ''
  return request<Issue[]>('GET', `/api/v1/issues${qs}`)
}

export async function getIssue(id: string): Promise<Issue> {
  return request<Issue>('GET', `/api/v1/issues/${encodeURIComponent(id)}`)
}

export async function updateIssueStatus(
  id: string,
  status: IssueStatus,
): Promise<Issue> {
  return request<Issue>('PATCH', `/api/v1/issues/${encodeURIComponent(id)}/status`, {
    status,
  })
}

export async function addComment(issueId: string, body: string): Promise<Comment> {
  return request<Comment>(
    'POST',
    `/api/v1/issues/${encodeURIComponent(issueId)}/comments`,
    { body },
  )
}

export async function listComments(issueId: string): Promise<Comment[]> {
  return request<Comment[]>(
    'GET',
    `/api/v1/issues/${encodeURIComponent(issueId)}/comments`,
  )
}

export async function getSummary(): Promise<Summary> {
  return request<Summary>('GET', '/api/v1/summary')
}
