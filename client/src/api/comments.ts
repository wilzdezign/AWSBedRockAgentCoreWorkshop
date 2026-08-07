import { api } from './client'
import type { Comment } from '../types'

function base(issueId: string): string {
  return `/api/v1/issues/${encodeURIComponent(issueId)}/comments`
}

export function listComments(issueId: string): Promise<Comment[]> {
  return api.get<Comment[]>(base(issueId))
}

export function addComment(issueId: string, body: string): Promise<Comment> {
  return api.post<Comment>(base(issueId), { body })
}
