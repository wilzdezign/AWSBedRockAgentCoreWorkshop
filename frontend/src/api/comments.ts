import { api } from './client'
import type { Comment, SingleResponse, CollectionResponse } from '../types'

export async function listComments(issueId: string): Promise<CollectionResponse<Comment>> {
  return api.get<CollectionResponse<Comment>>(
    `/issues/${encodeURIComponent(issueId)}/comments`,
  )
}

export async function addComment(
  issueId: string,
  body: string,
): Promise<SingleResponse<Comment>> {
  return api.post<SingleResponse<Comment>>(
    `/issues/${encodeURIComponent(issueId)}/comments`,
    { body },
  )
}
