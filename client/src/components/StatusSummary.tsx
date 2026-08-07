import { useEffect, useState } from 'react'
import { getSummary } from '../api/summary'
import type { Summary } from '../types'
import { LoadingSpinner } from './LoadingSpinner'
import { ErrorBanner } from './ErrorBanner'
import { ApiClientError } from '../api/client'

interface Props {
  /** Increment this to trigger a refresh from outside the component */
  refreshKey?: number
}

export function StatusSummary({ refreshKey = 0 }: Props) {
  const [summary, setSummary] = useState<Summary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    getSummary()
      .then(setSummary)
      .catch((err) => {
        const msg = err instanceof ApiClientError ? err.message : 'Failed to load summary'
        setError(msg)
      })
      .finally(() => setLoading(false))
  }, [refreshKey])

  return (
    <section className="status-summary" aria-label="Issue counts by status">
      <h2 className="status-summary__title">Summary</h2>
      {loading && <LoadingSpinner label="Loading summary…" />}
      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}
      {summary && (
        <ul className="status-summary__list">
          <li className="status-summary__item status-summary__item--open">
            <span className="status-summary__count">{summary.open}</span>
            <span className="status-summary__label">Open</span>
          </li>
          <li className="status-summary__item status-summary__item--in-progress">
            <span className="status-summary__count">{summary.in_progress}</span>
            <span className="status-summary__label">In Progress</span>
          </li>
          <li className="status-summary__item status-summary__item--done">
            <span className="status-summary__count">{summary.done}</span>
            <span className="status-summary__label">Done</span>
          </li>
        </ul>
      )}
    </section>
  )
}
