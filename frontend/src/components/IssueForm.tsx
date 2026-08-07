import { useState, type FormEvent } from 'react'
import { createIssue } from '../api/issues'
import { ApiError } from '../api/client'

interface Props {
  onCreated: () => void
}

export function IssueForm({ onCreated }: Props) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSuccess(false)
    setSubmitting(true)
    try {
      await createIssue(title.trim(), description)
      setTitle('')
      setDescription('')
      setSuccess(true)
      onCreated()
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to create issue',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="card" aria-label="Create new issue">
      <h2 className="card__heading">New Issue</h2>

      <form className="form" onSubmit={(e) => void handleSubmit(e)} noValidate>
        <div className="form__field">
          <label htmlFor="issue-title" className="label">
            Title <span aria-hidden="true">*</span>
          </label>
          <input
            id="issue-title"
            type="text"
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Short, descriptive title"
            required
            aria-required="true"
            disabled={submitting}
          />
        </div>

        <div className="form__field">
          <label htmlFor="issue-description" className="label">
            Description
          </label>
          <textarea
            id="issue-description"
            className="textarea"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Steps to reproduce, context, acceptance criteria…"
            rows={4}
            disabled={submitting}
          />
        </div>

        {error && (
          <p className="form__error" role="alert">
            {error}
          </p>
        )}

        {success && (
          <p className="form__success" role="status">
            Issue created.
          </p>
        )}

        <div className="form__actions">
          <button
            type="submit"
            className="btn btn--primary"
            disabled={submitting || title.trim() === ''}
          >
            {submitting ? 'Creating…' : 'Create Issue'}
          </button>
        </div>
      </form>
    </section>
  )
}
