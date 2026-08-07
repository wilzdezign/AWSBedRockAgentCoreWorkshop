import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { createIssue } from '../api/issues'
import { ApiClientError } from '../api/client'
import { ErrorBanner } from './ErrorBanner'

export function CreateIssue() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<{ message: string; code?: string } | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    if (!title.trim()) {
      setError({ message: 'Title is required.', code: 'VALIDATION_ERROR' })
      return
    }

    setSubmitting(true)
    try {
      const issue = await createIssue(title.trim(), description.trim())
      navigate(`/issues/${issue.id}`)
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError({ message: err.message, code: err.code })
      } else {
        setError({ message: 'An unexpected error occurred.' })
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="create-issue">
      <h1 className="page-title">New Issue</h1>

      {error && (
        <ErrorBanner
          message={error.message}
          code={error.code}
          onDismiss={() => setError(null)}
        />
      )}

      <form className="form" onSubmit={handleSubmit} noValidate>
        <div className="form__group">
          <label className="form__label" htmlFor="issue-title">
            Title <span className="form__required" aria-hidden="true">*</span>
          </label>
          <input
            id="issue-title"
            className="form__input"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Brief, descriptive title"
            required
            aria-required="true"
            disabled={submitting}
            autoFocus
          />
        </div>

        <div className="form__group">
          <label className="form__label" htmlFor="issue-description">
            Description
          </label>
          <textarea
            id="issue-description"
            className="form__textarea"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Provide details about this issue (optional)"
            rows={6}
            disabled={submitting}
          />
        </div>

        <div className="form__actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => navigate('/')}
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn--primary"
            disabled={submitting || !title.trim()}
          >
            {submitting ? 'Creating…' : 'Create Issue'}
          </button>
        </div>
      </form>
    </div>
  )
}
