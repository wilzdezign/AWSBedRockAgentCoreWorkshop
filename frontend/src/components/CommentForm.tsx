import { useState, type FormEvent } from 'react'
import { addComment } from '../api/comments'
import { ApiError } from '../api/client'

interface Props {
  issueId: string
  onAdded: () => void
}

export function CommentForm({ issueId, onAdded }: Props) {
  const [body, setBody] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSuccess(false)
    setSubmitting(true)
    try {
      await addComment(issueId, body.trim())
      setBody('')
      setSuccess(true)
      onAdded()
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to add comment',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="comment-form" aria-label="Add comment">
      <h3 className="comment-form__heading">Add Comment</h3>

      <form className="form" onSubmit={(e) => void handleSubmit(e)} noValidate>
        <div className="form__field">
          <label htmlFor={`comment-body-${issueId}`} className="label">
            Comment <span aria-hidden="true">*</span>
          </label>
          <textarea
            id={`comment-body-${issueId}`}
            className="textarea"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Your comment…"
            rows={3}
            disabled={submitting}
            aria-required="true"
          />
        </div>

        {error && (
          <p className="form__error" role="alert">
            {error}
          </p>
        )}

        {success && (
          <p className="form__success" role="status">
            Comment added.
          </p>
        )}

        <div className="form__actions">
          <button
            type="submit"
            className="btn btn--primary"
            disabled={submitting || body.trim() === ''}
          >
            {submitting ? 'Posting…' : 'Post Comment'}
          </button>
        </div>
      </form>
    </section>
  )
}
