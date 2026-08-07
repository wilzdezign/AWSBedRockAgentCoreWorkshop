import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getIssue, updateIssueStatus } from '../api/issues'
import type { Issue } from '../types'
import { STATUS_TRANSITIONS, STATUS_TRANSITION_LABELS } from '../types'
import { StatusBadge } from './StatusBadge'
import { LoadingSpinner } from './LoadingSpinner'
import { ErrorBanner } from './ErrorBanner'
import { ApiClientError } from '../api/client'

interface Props {
  issueId: string
  /** Called after a status transition succeeds so parents can refresh */
  onStatusChange?: () => void
}

export function IssueDetail({ issueId, onStatusChange }: Props) {
  const navigate = useNavigate()
  const [issue, setIssue] = useState<Issue | null>(null)
  const [loading, setLoading] = useState(true)
  const [transitioning, setTransitioning] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<{ message: string; code?: string } | null>(null)

  useEffect(() => {
    setLoading(true)
    setLoadError(null)
    getIssue(issueId)
      .then(setIssue)
      .catch((err) => {
        const msg = err instanceof ApiClientError ? err.message : 'Failed to load issue'
        setLoadError(msg)
      })
      .finally(() => setLoading(false))
  }, [issueId])

  async function handleTransition() {
    if (!issue) return
    const nextStatus = STATUS_TRANSITIONS[issue.status]
    if (!nextStatus) return

    setTransitioning(true)
    setActionError(null)
    try {
      const updated = await updateIssueStatus(issue.id, nextStatus)
      setIssue(updated)
      onStatusChange?.()
    } catch (err) {
      if (err instanceof ApiClientError) {
        setActionError({ message: err.message, code: err.code })
      } else {
        setActionError({ message: 'Status update failed.' })
      }
    } finally {
      setTransitioning(false)
    }
  }

  if (loading) return <LoadingSpinner label="Loading issue…" />

  if (loadError) {
    return (
      <div>
        <ErrorBanner message={loadError} />
        <button className="btn btn--secondary" onClick={() => navigate('/')}>
          Back to Issues
        </button>
      </div>
    )
  }

  if (!issue) return null

  const nextStatus = STATUS_TRANSITIONS[issue.status]
  const transitionLabel = STATUS_TRANSITION_LABELS[issue.status]

  return (
    <article className="issue-detail">
      <div className="issue-detail__nav">
        <button className="btn btn--ghost" onClick={() => navigate('/')}>
          ← Back
        </button>
      </div>

      <header className="issue-detail__header">
        <h1 className="issue-detail__title">{issue.title}</h1>
        <div className="issue-detail__meta">
          <StatusBadge status={issue.status} />
          <span className="issue-detail__id">#{issue.id}</span>
          <time
            className="issue-detail__date"
            dateTime={issue.createdAt}
            title={`Created: ${new Date(issue.createdAt).toLocaleString()}`}
          >
            Opened {new Date(issue.createdAt).toLocaleDateString()}
          </time>
          {issue.updatedAt !== issue.createdAt && (
            <time
              className="issue-detail__date"
              dateTime={issue.updatedAt}
              title={`Updated: ${new Date(issue.updatedAt).toLocaleString()}`}
            >
              · Updated {new Date(issue.updatedAt).toLocaleDateString()}
            </time>
          )}
        </div>
      </header>

      {issue.description && (
        <section className="issue-detail__body">
          <p className="issue-detail__description">{issue.description}</p>
        </section>
      )}

      {actionError && (
        <ErrorBanner
          message={actionError.message}
          code={actionError.code}
          onDismiss={() => setActionError(null)}
        />
      )}

      {nextStatus && transitionLabel && (
        <div className="issue-detail__actions">
          <button
            className={`btn btn--primary btn--transition btn--transition-${nextStatus}`}
            onClick={handleTransition}
            disabled={transitioning}
          >
            {transitioning ? 'Updating…' : transitionLabel}
          </button>
        </div>
      )}

      {!nextStatus && (
        <div className="issue-detail__actions">
          <span className="issue-detail__final-status">This issue is closed (done).</span>
        </div>
      )}
    </article>
  )
}
