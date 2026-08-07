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

export interface ApiError {
  error: string
}

/** Legal next states given the current state */
export const NEXT_STATES: Record<IssueStatus, IssueStatus[]> = {
  open: ['in_progress'],
  in_progress: ['done'],
  done: [],
}

export const STATUS_LABELS: Record<IssueStatus, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  done: 'Done',
}
