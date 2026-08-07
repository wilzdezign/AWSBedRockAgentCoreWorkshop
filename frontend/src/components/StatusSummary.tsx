import { useEffect, useState } from 'react'
import { getSummary } from '@/api/client'
import type { Summary } from '@/types'
import styles from './StatusSummary.module.css'

interface Props {
  /** Increment to force a refresh */
  refreshKey?: number
}

export function StatusSummary({ refreshKey }: Props) {
  const [summary, setSummary] = useState<Summary | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    getSummary()
      .then((s) => { if (!cancelled) { setSummary(s); setLoading(false) } })
      .catch((e: unknown) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : String(e))
          setLoading(false)
        }
      })
    return () => { cancelled = true }
  }, [refreshKey])

  return (
    <section className={styles.root} aria-label="Issue status summary">
      <h2 className={styles.title}>Summary</h2>
      {loading && <p className={styles.muted}>Loading…</p>}
      {error && (
        <p className={styles.error} role="alert">
          Failed to load summary: {error}
        </p>
      )}
      {!loading && !error && summary && (
        <div className={styles.cards}>
          <SummaryCard label="Open"        count={summary.open}        variant="open" />
          <SummaryCard label="In Progress" count={summary.in_progress} variant="in-progress" />
          <SummaryCard label="Done"        count={summary.done}        variant="done" />
        </div>
      )}
    </section>
  )
}

interface CardProps {
  label: string
  count: number
  variant: 'open' | 'in-progress' | 'done'
}

function SummaryCard({ label, count, variant }: CardProps) {
  return (
    <div className={`${styles.card} ${styles[variant]}`}>
      <span className={styles.count} aria-label={`${count} ${label}`}>{count}</span>
      <span className={styles.label}>{label}</span>
    </div>
  )
}
