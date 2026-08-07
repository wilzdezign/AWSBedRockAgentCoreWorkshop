import { useState } from 'react'
import { updateIssueStatus } from '../api/issues'
import { ApiError } from '../api/client'
import type { Issue, IssueStatus } from '../types'
import { STATUS_TRANSITIONS, STATUS_LABELS } from '../types'

interface Props {
  issue: Issue
  onUpdated: (updated: Issue) => void
}

const TRANSITION_LABELS: Record<IssueStatus, string> = {
  open: 'Start (→ In Progress)',
  in_progress: 'Complete (→ Done)',
  done: '',
}

export function StatusControl({ issue, onUpdated }: Props) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const nextStatus = STATUS_TRANSITIONS[issue.status]

  async function handleAdvance() {
    if (!nextStatus) return
    setError(null)
    setLoading(true)
    try {
      const res = await updateIssueStatus(issue.id, nextStatus)
      onUpdated(res.data)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(
          err.status === 409
            ? `Illegal transition: ${err.message}`
            : err.status === 422
              ? `Invalid status: ${err.message}`
              : err.message,
        )
      } else {
        setError('Failed to update status')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="status-control" aria-label="Issue status">
      <span
        className={`status-badge status-badge--${issue.status.replace('_', '-')}`}
      >
        {STATUS_LABELS[issue.status]}
      </span>

      {nextStatus && (
        <button
          className="btn btn--accent"
          onClick={() => void handleAdvance()}
          disabled={loading}
          aria-label={`Advance status to ${STATUS_LABELS[nextStatus]}`}
        >
          {loading ? 'Updating…' : TRANSITION_LABELS[issue.status]}
        </button>
      )}

      {error && (
        <p className="status-control__error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
