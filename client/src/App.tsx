import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { HomePage } from './pages/HomePage'
import { NewIssuePage } from './pages/NewIssuePage'
import { IssuePage } from './pages/IssuePage'
import { API_ORIGIN } from './api/client'
import './styles/index.css'

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <header className="app-header">
          <div className="app-header__inner">
            <Link to="/" className="app-header__logo">
              <span className="app-header__logo-icon" aria-hidden="true">⚙</span>
              Issue Tracker
            </Link>
            <nav className="app-header__nav" aria-label="Main navigation">
              <Link to="/" className="app-header__nav-link">Issues</Link>
              <Link to="/issues/new" className="btn btn--primary btn--sm">
                New Issue
              </Link>
            </nav>
          </div>
          <div className="app-header__api-origin" title="Resolved API origin">
            API: {API_ORIGIN}
          </div>
        </header>

        <div className="app-body">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/issues/new" element={<NewIssuePage />} />
            <Route path="/issues/:id" element={<IssuePage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  )
}

function NotFound() {
  return (
    <div className="not-found">
      <h1>404 — Page not found</h1>
      <Link to="/" className="btn btn--primary">Back to Issues</Link>
    </div>
  )
}

export default App
