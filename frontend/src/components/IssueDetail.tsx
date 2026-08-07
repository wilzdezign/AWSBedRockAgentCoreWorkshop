import { useEffect, useState, useCallback } from 'react'
import { getIssue } from '../api/issues'
import { ApiError } from '../api/client'
import type { Issue } from '../types'
import { StatusControl } from './StatusControl'
import { CommentList } from './CommentList'
import { CommentForm } from './CommentForm'

interface Props {
  issueId: string
  onBack: () => void
  onIssueUpdated: () => void
}

export function IssueDetail({ issueId, onBack, onIssueUpdated }: Props) {
  const [issue, setIssue] = useState<Issue | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [commentRefreshKey, setCommentRefreshKey] = useState(0)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getIssue(issueId)
      setIssue(res.data)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.status === 404
            ? 'Issue not found.'
            : err.message
          : 'Failed to load issue',
      )
    } finally {
      setLoading(false)
    }
  }, [issueId])

  useEffect(() => {
    void load()
  }, [load])

  function handleStatusUpdated(updated: Issue) {
    setIssue(updated)
    onIssueUpdated()
  }

  function handleCommentAdded() {
    setCommentRefreshKey((k) => k + 1)
  }

  return (
    <article className="issue-detail">
      <div className="issue-detail__nav">
        <button className="btn btn--ghost" onClick={onBack} aria-label="Back to issue list">
          ← Back
        </button>
      </div>

      {loading && <p className="state-loading">Loading issue…</p>}

      {error && (
        <p className="state-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && issue && (
        <>
          <header className="issue-detail__header">
            <h2 className="issue-detail__title">{issue.title}</h2>
            <div className="issue-detail__meta">
              <time dateTime={issue.created_at} className="issue-detail__date">
                Opened {new Date(issue.created_at).toLocaleString()}
              </time>
              {issue.updated_at !== issue.created_at && (
                <time dateTime={issue.updated_at} className="issue-detail__date">
                  · Updated {new Date(issue.updated_at).toLocaleString()}
                </time>
              )}
            </div>
          </header>

          {issue.description && (
            <div className="issue-detail__description">
              <h3 className="sr-only">Description</h3>
              <p>{issue.description}</p>
            </div>
          )}

          <div className="issue-detail__status-section">
            <StatusControl issue={issue} onUpdated={handleStatusUpdated} />
          </div>

          <hr className="divider" />

          <CommentList issueId={issueId} refreshKey={commentRefreshKey} />
          <CommentForm issueId={issueId} onAdded={handleCommentAdded} />
        </>
      )}
    </article>
  )
}
