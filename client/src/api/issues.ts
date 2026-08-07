import { api } from './client'
import type { Issue, IssueStatus } from '../types'

const BASE = '/api/v1/issues'

export function listIssues(status?: IssueStatus): Promise<Issue[]> {
  const qs = status ? `?status=${encodeURIComponent(status)}` : ''
  return api.get<Issue[]>(`${BASE}${qs}`)
}

export function getIssue(id: string): Promise<Issue> {
  return api.get<Issue>(`${BASE}/${encodeURIComponent(id)}`)
}

export function createIssue(title: string, description: string): Promise<Issue> {
  return api.post<Issue>(BASE, { title, description })
}

export function updateIssueStatus(id: string, status: IssueStatus): Promise<Issue> {
  return api.patch<Issue>(`${BASE}/${encodeURIComponent(id)}`, { status })
}
