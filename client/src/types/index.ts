// Domain types matching the shared contract

export type IssueStatus = 'open' | 'in_progress' | 'done'

export interface Issue {
  id: string
  title: string
  description: string
  status: IssueStatus
  createdAt: string
  updatedAt: string
}

export interface Comment {
  id: string
  issueId: string
  body: string
  createdAt: string
}

export interface Summary {
  open: number
  in_progress: number
  done: number
}

export interface ApiError {
  error: string
  code: string
}

// Legal status transitions as defined by the contract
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

export const STATUS_TRANSITION_LABELS: Record<IssueStatus, string | null> = {
  open: 'Start Progress',
  in_progress: 'Mark Done',
  done: null,
}

export const ALL_STATUSES: IssueStatus[] = ['open', 'in_progress', 'done']
