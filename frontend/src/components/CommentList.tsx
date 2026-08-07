import { useEffect, useState, useCallback } from 'react'
import { listComments } from '../api/comments'
import { ApiError } from '../api/client'
import type { Comment } from '../types'

interface Props {
  issueId: string
  refreshKey?: number
}

export function CommentList({ issueId, refreshKey = 0 }: Props) {
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await listComments(issueId)
      setComments(res.data)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to load comments',
      )
    } finally {
      setLoading(false)
    }
  }, [issueId])

  useEffect(() => {
    void load()
  }, [load, refreshKey])

  return (
    <section className="comment-list" aria-label="Comments">
      <h3 className="comment-list__heading">
        Comments{!loading && ` (${comments.length})`}
      </h3>

      {loading && <p className="state-loading">Loading comments…</p>}

      {error && (
        <p className="state-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && comments.length === 0 && (
        <p className="state-empty">No comments yet.</p>
      )}

      {!loading && !error && comments.length > 0 && (
        <ol className="comment-list__items" role="list">
          {comments.map((comment) => (
            <li key={comment.id} className="comment">
              <p className="comment__body">{comment.body}</p>
              <p className="comment__meta">
                <time dateTime={comment.created_at}>
                  {new Date(comment.created_at).toLocaleString()}
                </time>
              </p>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
