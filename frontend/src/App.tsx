import { useState, useEffect } from 'react'
import { BASE_URL } from './api/client'
import { SummaryBar } from './components/SummaryBar'
import { IssueList } from './components/IssueList'
import { IssueForm } from './components/IssueForm'
import { IssueDetail } from './components/IssueDetail'

type View =
  | { type: 'list' }
  | { type: 'detail'; issueId: string }

function readView(): View {
  const hash = window.location.hash
  const match = hash.match(/^#\/issues\/(.+)$/)
  if (match) return { type: 'detail', issueId: decodeURIComponent(match[1]) }
  return { type: 'list' }
}

export function App() {
  const [view, setView] = useState<View>(readView)
  const [summaryRefreshKey, setSummaryRefreshKey] = useState(0)
  const [listRefreshKey, setListRefreshKey] = useState(0)
  const [showNewForm, setShowNewForm] = useState(false)

  // Keep URL in sync
  useEffect(() => {
    if (view.type === 'detail') {
      window.location.hash = `/issues/${encodeURIComponent(view.issueId)}`
    } else {
      window.location.hash = ''
    }
  }, [view])

  // Handle browser back/forward
  useEffect(() => {
    function onHashChange() {
      setView(readView())
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  function handleSelectIssue(id: string) {
    setView({ type: 'detail', issueId: id })
  }

  function handleBack() {
    setView({ type: 'list' })
  }

  function handleIssueCreated() {
    setSummaryRefreshKey((k) => k + 1)
    setListRefreshKey((k) => k + 1)
    setShowNewForm(false)
  }

  function handleIssueUpdated() {
    setSummaryRefreshKey((k) => k + 1)
    setListRefreshKey((k) => k + 1)
  }

  return (
    <div className="app">
      <header className="app__header">
        <div className="app__header-inner">
          <button
            className="app__logo"
            onClick={() => setView({ type: 'list' })}
            aria-label="Go to issue list"
          >
            Issue Tracker
          </button>
          <span className="app__api-url" title="Resolved API base URL">
            API: {BASE_URL}
          </span>
        </div>
      </header>

      <main className="app__main">
        <SummaryBar refreshKey={summaryRefreshKey} />

        {view.type === 'list' && (
          <div className="layout-two-col">
            <div className="layout-two-col__primary">
              <IssueList
                onSelectIssue={handleSelectIssue}
                refreshKey={listRefreshKey}
              />
            </div>
            <aside className="layout-two-col__sidebar">
              {showNewForm ? (
                <IssueForm onCreated={handleIssueCreated} />
              ) : (
                <div className="card">
                  <button
                    className="btn btn--primary btn--full"
                    onClick={() => setShowNewForm(true)}
                  >
                    + New Issue
                  </button>
                </div>
              )}
            </aside>
          </div>
        )}

        {view.type === 'detail' && (
          <IssueDetail
            issueId={view.issueId}
            onBack={handleBack}
            onIssueUpdated={handleIssueUpdated}
          />
        )}
      </main>

      <footer className="app__footer">
        <p>
          API base resolved at runtime:{' '}
          <code className="code">{BASE_URL}</code>
        </p>
      </footer>
    </div>
  )
}
