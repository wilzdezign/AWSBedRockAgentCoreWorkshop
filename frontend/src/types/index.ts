// Domain types matching the shared contract

export type IssueStatus = 'open' | 'in_progress' | 'done'

export interface Issue {
  id: string
  title: string
  description: string
  status: IssueStatus
  created_at: string
  updated_at: string
}

export interface Comment {
  id: string
  issue_id: string
  body: string
  created_at: string
}

export interface Summary {
  open: number
  in_progress: number
  done: number
}

// API response envelopes
export interface SingleResponse<T> {
  data: T
}

export interface CollectionResponse<T> {
  data: T[]
  meta: { total: number }
}

export interface ErrorResponse {
  error: {
    code: string
    message: string
  }
}

// Legal status transitions from integration brief
export const STATUS_TRANSITIONS: Record<IssueStatus, IssueStatus | null> = {
  open: 'in_progress',
  in_progress: 'done',
  done: null,
}

export const STATUS_LABELS: Record<IssueStatus, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  done: 'Done',
}

export const ALL_STATUSES: IssueStatus[] = ['open', 'in_progress', 'done']
