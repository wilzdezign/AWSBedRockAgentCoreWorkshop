import { useState } from 'react'
import { getApiBase } from '@/api/client'
import { CreateIssue } from '@/components/CreateIssue'
import { IssueDetail } from '@/components/IssueDetail'
import { IssueList } from '@/components/IssueList'
import { StatusSummary } from '@/components/StatusSummary'
import type { Issue } from '@/types'
import styles from './App.module.css'

export function App() {
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null)
  // Bump to force re-fetches after mutations
  const [summaryKey, setSummaryKey] = useState(0)
  const [listKey, setListKey] = useState(0)
  const [view, setView] = useState<'list' | 'create'>('list')

  const apiBase = getApiBase()

  function handleIssueCreated(issue: Issue) {
    setSummaryKey((k) => k + 1)
    setListKey((k) => k + 1)
    setSelectedIssue(issue)
    setView('list')
  }

  function handleStatusChanged(updated: Issue) {
    setSummaryKey((k) => k + 1)
    setListKey((k) => k + 1)
    setSelectedIssue(updated)
  }

  return (
    <div className={styles.layout}>
      {/* Top bar */}
      <header className={styles.topbar}>
        <div className={styles.topbarInner}>
          <div className={styles.brand}>
            <span className={styles.brandIcon} aria-hidden="true">⬡</span>
            <span className={styles.brandName}>Issue Tracker</span>
          </div>
          <nav className={styles.topbarNav}>
            <button
              className={`${styles.navBtn} ${view === 'list' ? styles.navBtnActive : ''}`}
              onClick={() => setView('list')}
              aria-current={view === 'list' ? 'page' : undefined}
            >
              Issues
            </button>
            <button
              className={`${styles.navBtn} ${view === 'create' ? styles.navBtnActive : ''}`}
              onClick={() => setView('create')}
              aria-current={view === 'create' ? 'page' : undefined}
            >
              New Issue
            </button>
          </nav>
          <div className={styles.endpointBadge} title="Resolved API origin">
            <span className={styles.endpointLabel}>API</span>
            <code className={styles.endpointUrl}>{apiBase}</code>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className={styles.main}>
        {view === 'create' ? (
          <div className={styles.createView}>
            <CreateIssue onCreated={handleIssueCreated} />
          </div>
        ) : (
          <div className={styles.listView}>
            {/* Left column */}
            <div className={styles.sidebar}>
              <StatusSummary refreshKey={summaryKey} />
              <IssueList
                selectedId={selectedIssue?.id}
                onSelect={setSelectedIssue}
                refreshKey={listKey}
              />
            </div>

            {/* Right column */}
            <div className={styles.detail}>
              {selectedIssue ? (
                <IssueDetail
                  key={selectedIssue.id}
                  issueId={selectedIssue.id}
                  onStatusChanged={handleStatusChanged}
                />
              ) : (
                <div className={styles.placeholder}>
                  <p>Select an issue to view details.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
