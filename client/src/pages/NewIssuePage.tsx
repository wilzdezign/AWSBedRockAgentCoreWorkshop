import { Link } from 'react-router-dom'
import { CreateIssue } from '../components/CreateIssue'

export function NewIssuePage() {
  return (
    <div className="page-layout page-layout--centered">
      <main className="page-layout__main page-layout__main--narrow">
        <nav className="breadcrumb">
          <Link to="/" className="breadcrumb__link">Issues</Link>
          <span className="breadcrumb__sep" aria-hidden="true">/</span>
          <span className="breadcrumb__current">New</span>
        </nav>
        <CreateIssue />
      </main>
    </div>
  )
}
