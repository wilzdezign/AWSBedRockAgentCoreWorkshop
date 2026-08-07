import { api } from './client'
import type {
  Issue,
  IssueStatus,
  SingleResponse,
  CollectionResponse,
} from '../types'

export async function listIssues(status?: IssueStatus): Promise<CollectionResponse<Issue>> {
  const qs = status ? `?status=${encodeURIComponent(status)}` : ''
  return api.get<CollectionResponse<Issue>>(`/issues${qs}`)
}

export async function getIssue(id: string): Promise<SingleResponse<Issue>> {
  return api.get<SingleResponse<Issue>>(`/issues/${encodeURIComponent(id)}`)
}

export async function createIssue(
  title: string,
  description: string,
): Promise<SingleResponse<Issue>> {
  return api.post<SingleResponse<Issue>>('/issues', { title, description })
}

export async function updateIssueStatus(
  id: string,
  status: IssueStatus,
): Promise<SingleResponse<Issue>> {
  return api.patch<SingleResponse<Issue>>(
    `/issues/${encodeURIComponent(id)}/status`,
    { status },
  )
}
