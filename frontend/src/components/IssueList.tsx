import { useEffect, useState, useCallback } from 'react'
import { listIssues } from '../api/issues'
import { ApiError } from '../api/client'
import type { Issue, IssueStatus } from '../types'
import { ALL_STATUSES, STATUS_LABELS } from '../types'

interface Props {
  onSelectIssue: (id: string) => void
  refreshKey?: number
}

export function IssueList({ onSelectIssue, refreshKey = 0 }: Props) {
  const [issues, setIssues] = useState<Issue[]>([])
  const [total, setTotal] = useState(0)
  const [filter, setFilter] = useState<IssueStatus | ''>('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async (status: IssueStatus | '') => {
    setLoading(true)
    setError(null)
    try {
      const res = await listIssues(status || undefined)
      setIssues(res.data)
      setTotal(res.meta.total)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to load issues',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load(filter)
  }, [load, filter, refreshKey])

  return (
    <section className="issue-list" aria-label="Issues">
      <div className="issue-list__toolbar">
        <h2 className="issue-list__heading">
          Issues{!loading && ` (${total})`}
        </h2>
        <div className="issue-list__filter">
          <label htmlFor="status-filter" className="label">
            Filter by status
          </label>
          <select
            id="status-filter"
            className="select"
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

      {loading && <p className="state-loading">Loading issues…</p>}

      {error && (
        <p className="state-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && issues.length === 0 && (
        <p className="state-empty">
          No issues found
          {filter ? ` with status "${STATUS_LABELS[filter]}"` : ''}.
        </p>
      )}

      {!loading && !error && issues.length > 0 && (
        <ul className="issue-list__items" role="list">
          {issues.map((issue) => (
            <li key={issue.id} className="issue-card">
              <button
                className="issue-card__btn"
                onClick={() => onSelectIssue(issue.id)}
              >
                <span className="issue-card__title">{issue.title}</span>
                <span
                  className={`status-badge status-badge--${issue.status.replace('_', '-')}`}
                  aria-label={`Status: ${STATUS_LABELS[issue.status]}`}
                >
                  {STATUS_LABELS[issue.status]}
                </span>
              </button>
              <p className="issue-card__meta">
                <time dateTime={issue.created_at}>
                  Created {new Date(issue.created_at).toLocaleString()}
                </time>
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
