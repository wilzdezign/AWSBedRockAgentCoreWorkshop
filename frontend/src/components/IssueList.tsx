import { useCallback, useEffect, useState } from 'react'
import { listIssues } from '@/api/client'
import type { Issue, IssueStatus } from '@/types'
import { STATUS_LABELS } from '@/types'
import { StatusBadge } from './StatusBadge'
import styles from './IssueList.module.css'

const FILTER_OPTIONS: Array<{ value: IssueStatus | ''; label: string }> = [
  { value: '', label: 'All' },
  { value: 'open', label: STATUS_LABELS.open },
  { value: 'in_progress', label: STATUS_LABELS.in_progress },
  { value: 'done', label: STATUS_LABELS.done },
]

interface Props {
  selectedId?: string
  onSelect: (issue: Issue) => void
  /** Increment to force a refresh (e.g. after creating an issue) */
  refreshKey?: number
}

export function IssueList({ selectedId, onSelect, refreshKey }: Props) {
  const [filter, setFilter] = useState<IssueStatus | ''>('')
  const [issues, setIssues] = useState<Issue[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    listIssues(filter || undefined)
      .then((list) => { if (!cancelled) { setIssues(list); setLoading(false) } })
      .catch((e: unknown) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : String(e))
          setLoading(false)
        }
      })
    return () => { cancelled = true }
  }, [filter])

  useEffect(() => {
    return load()
  }, [load, refreshKey])

  return (
    <section className={styles.root}>
      <div className={styles.header}>
        <h2 className={styles.heading}>Issues</h2>
        <button
          className={styles.refresh}
          onClick={load}
          aria-label="Refresh issue list"
          title="Refresh"
        >
          ↺
        </button>
      </div>

      {/* Filter control */}
      <div className={styles.filterBar} role="group" aria-label="Filter by status">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            className={`${styles.filterBtn} ${filter === opt.value ? styles.filterBtnActive : ''}`}
            onClick={() => setFilter(opt.value)}
            aria-pressed={filter === opt.value}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {loading && (
        <p className={styles.muted} aria-live="polite">Loading…</p>
      )}

      {error && !loading && (
        <p className={styles.error} role="alert">
          Failed to load issues: {error}
        </p>
      )}

      {!loading && !error && issues.length === 0 && (
        <p className={styles.empty}>
          {filter ? `No ${STATUS_LABELS[filter]} issues.` : 'No issues yet.'}
        </p>
      )}

      {!loading && !error && issues.length > 0 && (
        <ul className={styles.list} aria-label="Issue list">
          {issues.map((issue) => (
            <li key={issue.id}>
              <button
                className={`${styles.item} ${selectedId === issue.id ? styles.itemSelected : ''}`}
                onClick={() => onSelect(issue)}
                aria-current={selectedId === issue.id ? 'true' : undefined}
              >
                <div className={styles.itemTop}>
                  <span className={styles.itemTitle}>{issue.title}</span>
                  <StatusBadge status={issue.status} />
                </div>
                <div className={styles.itemMeta}>
                  <span className={styles.itemId}>#{issue.id.slice(0, 8)}</span>
                  <span className={styles.itemDate}>
                    {new Date(issue.created_at).toLocaleDateString()}
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
