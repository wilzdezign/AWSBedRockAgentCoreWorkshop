import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listIssues } from '../api/issues'
import type { Issue, IssueStatus } from '../types'
import { ALL_STATUSES, STATUS_LABELS } from '../types'
import { StatusBadge } from './StatusBadge'
import { LoadingSpinner } from './LoadingSpinner'
import { ErrorBanner } from './ErrorBanner'
import { ApiClientError } from '../api/client'

interface Props {
  /** Increment to trigger a refresh */
  refreshKey?: number
}

export function IssueList({ refreshKey = 0 }: Props) {
  const [issues, setIssues] = useState<Issue[]>([])
  const [filter, setFilter] = useState<IssueStatus | ''>('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<{ message: string; code?: string } | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    listIssues(filter || undefined)
      .then(setIssues)
      .catch((err) => {
        if (err instanceof ApiClientError) {
          setError({ message: err.message, code: err.code })
        } else {
          setError({ message: 'Failed to load issues.' })
        }
      })
      .finally(() => setLoading(false))
  }, [filter, refreshKey])

  return (
    <section className="issue-list">
      <div className="issue-list__header">
        <h2 className="issue-list__title">Issues</h2>
        <div className="issue-list__filter">
          <label htmlFor="status-filter" className="issue-list__filter-label">
            Filter by status
          </label>
          <select
            id="status-filter"
            className="form__select"
            value={filter}
            onChange={(e) => setFilter(e.target.value as IssueStatus | '')}
          >
            <option value="">All statuses</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <ErrorBanner
          message={error.message}
          code={error.code}
          onDismiss={() => setError(null)}
        />
      )}

      {loading && <LoadingSpinner label="Loading issues…" />}

      {!loading && !error && issues.length === 0 && (
        <p className="empty-state">
          {filter
            ? `No ${STATUS_LABELS[filter as IssueStatus].toLowerCase()} issues.`
            : 'No issues yet. Create the first one!'}
        </p>
      )}

      {!loading && issues.length > 0 && (
        <ul className="issue-list__items">
          {issues.map((issue) => (
            <li key={issue.id} className="issue-card">
              <Link to={`/issues/${issue.id}`} className="issue-card__link">
                <div className="issue-card__header">
                  <span className="issue-card__title">{issue.title}</span>
                  <StatusBadge status={issue.status} />
                </div>
                {issue.description && (
                  <p className="issue-card__description">{issue.description}</p>
                )}
                <div className="issue-card__meta">
                  <span className="issue-card__id">#{issue.id}</span>
                  <time
                    className="issue-card__date"
                    dateTime={issue.createdAt}
                    title={new Date(issue.createdAt).toLocaleString()}
                  >
                    {new Date(issue.createdAt).toLocaleDateString()}
                  </time>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
