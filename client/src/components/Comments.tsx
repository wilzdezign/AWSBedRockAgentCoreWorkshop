import { useEffect, useState, type FormEvent } from 'react'
import { listComments, addComment } from '../api/comments'
import type { Comment } from '../types'
import { LoadingSpinner } from './LoadingSpinner'
import { ErrorBanner } from './ErrorBanner'
import { ApiClientError } from '../api/client'

interface Props {
  issueId: string
}

export function Comments({ issueId }: Props) {
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [body, setBody] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<{ message: string; code?: string } | null>(null)

  function loadComments() {
    setLoading(true)
    setLoadError(null)
    listComments(issueId)
      .then(setComments)
      .catch((err) => {
        const msg = err instanceof ApiClientError ? err.message : 'Failed to load comments'
        setLoadError(msg)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadComments()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [issueId])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitError(null)

    if (!body.trim()) {
      setSubmitError({ message: 'Comment body cannot be empty.', code: 'VALIDATION_ERROR' })
      return
    }

    setSubmitting(true)
    try {
      const comment = await addComment(issueId, body.trim())
      setComments((prev) => [...prev, comment])
      setBody('')
    } catch (err) {
      if (err instanceof ApiClientError) {
        setSubmitError({ message: err.message, code: err.code })
      } else {
        setSubmitError({ message: 'Failed to add comment.' })
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="comments" aria-label="Comments">
      <h2 className="comments__title">Comments</h2>

      {loadError && <ErrorBanner message={loadError} onDismiss={() => setLoadError(null)} />}
      {loading && <LoadingSpinner label="Loading comments…" />}

      {!loading && !loadError && comments.length === 0 && (
        <p className="empty-state">No comments yet. Be the first to comment.</p>
      )}

      {comments.length > 0 && (
        <ul className="comments__list">
          {comments.map((comment) => (
            <li key={comment.id} className="comment">
              <div className="comment__meta">
                <span className="comment__id">#{comment.id.slice(0, 8)}</span>
                <time
                  className="comment__date"
                  dateTime={comment.createdAt}
                  title={new Date(comment.createdAt).toLocaleString()}
                >
                  {new Date(comment.createdAt).toLocaleString()}
                </time>
              </div>
              <p className="comment__body">{comment.body}</p>
            </li>
          ))}
        </ul>
      )}

      <form className="comments__form form" onSubmit={handleSubmit} noValidate>
        <div className="form__group">
          <label className="form__label" htmlFor="comment-body">
            Add a comment
          </label>
          <textarea
            id="comment-body"
            className="form__textarea"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Leave a comment…"
            rows={4}
            disabled={submitting}
          />
        </div>

        {submitError && (
          <ErrorBanner
            message={submitError.message}
            code={submitError.code}
            onDismiss={() => setSubmitError(null)}
          />
        )}

        <div className="form__actions form__actions--right">
          <button
            type="submit"
            className="btn btn--primary"
            disabled={submitting || !body.trim()}
          >
            {submitting ? 'Posting…' : 'Post Comment'}
          </button>
        </div>
      </form>
    </section>
  )
}
