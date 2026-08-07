import { Link } from 'react-router-dom'
import { IssueList } from '../components/IssueList'
import { StatusSummary } from '../components/StatusSummary'

export function HomePage() {
  return (
    <div className="page-layout">
      <aside className="page-layout__sidebar">
        <StatusSummary />
      </aside>
      <main className="page-layout__main">
        <div className="page-header">
          <h1 className="page-title">Issues</h1>
          <Link to="/issues/new" className="btn btn--primary">
            New Issue
          </Link>
        </div>
        <IssueList />
      </main>
    </div>
  )
}
