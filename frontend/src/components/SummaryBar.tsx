import { useEffect, useState, useCallback } from 'react'
import { getSummary } from '../api/summary'
import { BASE_URL } from '../api/client'
import type { Summary } from '../types'
import { ApiError } from '../api/client'

interface Props {
  /** Bump this counter to force a refresh */
  refreshKey?: number
}

export function SummaryBar({ refreshKey = 0 }: Props) {
  const [summary, setSummary] = useState<Summary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getSummary()
      setSummary(res.data)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? `${err.message} (${BASE_URL}/summary)`
          : 'Failed to load summary',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load, refreshKey])

  return (
    <div className="summary-bar" role="region" aria-label="Issue summary">
      <div className="summary-bar__header">
        <span className="summary-bar__title">Summary</span>
        <button
          className="btn btn--ghost btn--sm"
          onClick={() => void load()}
          aria-label="Refresh summary"
        >
          ↺
        </button>
      </div>

      {loading && <p className="state-loading">Loading summary…</p>}

      {error && (
        <p className="state-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && summary && (
        <div className="summary-bar__counts">
          <div className="summary-bar__pill summary-bar__pill--open">
            <span className="summary-bar__pill-label">Open</span>
            <span className="summary-bar__pill-count">{summary.open}</span>
          </div>
          <div className="summary-bar__pill summary-bar__pill--in-progress">
            <span className="summary-bar__pill-label">In Progress</span>
            <span className="summary-bar__pill-count">{summary.in_progress}</span>
          </div>
          <div className="summary-bar__pill summary-bar__pill--done">
            <span className="summary-bar__pill-label">Done</span>
            <span className="summary-bar__pill-count">{summary.done}</span>
          </div>
        </div>
      )}
    </div>
  )
}
