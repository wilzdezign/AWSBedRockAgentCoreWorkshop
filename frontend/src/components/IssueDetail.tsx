import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  addComment,
  getIssue,
  listComments,
  updateIssueStatus,
} from '@/api/client'
import type { Comment, Issue, IssueStatus } from '@/types'
import { NEXT_STATES, STATUS_LABELS } from '@/types'
import { StatusBadge } from './StatusBadge'
import styles from './IssueDetail.module.css'

interface Props {
  issueId: string
  /** Called after a status transition so the list can refresh */
  onStatusChanged?: (updated: Issue) => void
}

export function IssueDetail({ issueId, onStatusChanged }: Props) {
  const [issue, setIssue] = useState<Issue | null>(null)
  const [loadingIssue, setLoadingIssue] = useState(true)
  const [issueError, setIssueError] = useState<string | null>(null)

  const loadIssue = useCallback(() => {
    let cancelled = false
    setLoadingIssue(true)
    setIssueError(null)
    getIssue(issueId)
      .then((i) => { if (!cancelled) { setIssue(i); setLoadingIssue(false) } })
      .catch((e: unknown) => {
        if (!cancelled) {
          setIssueError(e instanceof Error ? e.message : String(e))
          setLoadingIssue(false)
        }
      })
    return () => { cancelled = true }
  }, [issueId])

  useEffect(() => {
    return loadIssue()
  }, [loadIssue])

  // ── status transition ──────────────────────────────────────────────────────
  const [transitioning, setTransitioning] = useState(false)
  const [transitionError, setTransitionError] = useState<string | null>(null)

  async function handleTransition(next: IssueStatus) {
    setTransitioning(true)
    setTransitionError(null)
    try {
      const updated = await updateIssueStatus(issueId, next)
      setIssue(updated)
      onStatusChanged?.(updated)
    } catch (e: unknown) {
      setTransitionError(e instanceof Error ? e.message : String(e))
    } finally {
      setTransitioning(false)
    }
  }

  // ── comments ───────────────────────────────────────────────────────────────
  const [comments, setComments] = useState<Comment[]>([])
  const [loadingComments, setLoadingComments] = useState(true)
  const [commentsError, setCommentsError] = useState<string | null>(null)
  const [commentBody, setCommentBody] = useState('')
  const [submittingComment, setSubmittingComment] = useState(false)
  const [commentSubmitError, setCommentSubmitError] = useState<string | null>(null)
  const [commentClientError, setCommentClientError] = useState<string | null>(null)

  const loadComments = useCallback(() => {
    let cancelled = false
    setLoadingComments(true)
    setCommentsError(null)
    listComments(issueId)
      .then((c) => { if (!cancelled) { setComments(c); setLoadingComments(false) } })
      .catch((e: unknown) => {
        if (!cancelled) {
          setCommentsError(e instanceof Error ? e.message : String(e))
          setLoadingComments(false)
        }
      })
    return () => { cancelled = true }
  }, [issueId])

  useEffect(() => {
    return loadComments()
  }, [loadComments])

  async function handleAddComment(e: FormEvent) {
    e.preventDefault()
    setCommentSubmitError(null)
    setCommentClientError(null)
    if (!commentBody.trim()) {
      setCommentClientError('Comment cannot be empty.')
      return
    }
    setSubmittingComment(true)
    try {
      const comment = await addComment(issueId, commentBody.trim())
      setComments((prev) => [...prev, comment])
      setCommentBody('')
    } catch (e: unknown) {
      setCommentSubmitError(e instanceof Error ? e.message : String(e))
    } finally {
      setSubmittingComment(false)
    }
  }

  // ── render ─────────────────────────────────────────────────────────────────

  if (loadingIssue) {
    return (
      <div className={styles.root}>
        <p className={styles.muted} aria-live="polite">Loading issue…</p>
      </div>
    )
  }

  if (issueError || !issue) {
    return (
      <div className={styles.root}>
        <p className={styles.error} role="alert">
          {issueError ?? 'Issue not found.'}
        </p>
      </div>
    )
  }

  const nextStates = NEXT_STATES[issue.status]

  return (
    <article className={styles.root}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.titleRow}>
          <h2 className={styles.title}>{issue.title}</h2>
          <StatusBadge status={issue.status} />
        </div>
        <p className={styles.meta}>
          <span className={styles.id}>#{issue.id.slice(0, 8)}</span>
          {' · '}
          <span>Created {new Date(issue.created_at).toLocaleString()}</span>
          {issue.updated_at !== issue.created_at && (
            <> {' · '} Updated {new Date(issue.updated_at).toLocaleString()}</>
          )}
        </p>
      </header>

      {/* Description */}
      {issue.description && (
        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Description</h3>
          <p className={styles.description}>{issue.description}</p>
        </section>
      )}

      {/* Status transitions */}
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Status</h3>
        {nextStates.length === 0 ? (
          <p className={styles.muted}>
            This issue is <strong>done</strong> and cannot be advanced further.
          </p>
        ) : (
          <div className={styles.transitions}>
            <p className={styles.muted}>
              Current: <StatusBadge status={issue.status} />
            </p>
            <div className={styles.transitionBtns}>
              {nextStates.map((next) => (
                <button
                  key={next}
                  className={styles.transitionBtn}
                  onClick={() => handleTransition(next)}
                  disabled={transitioning}
                  aria-busy={transitioning}
                >
                  Move to {STATUS_LABELS[next]}
                </button>
              ))}
            </div>
            {transitionError && (
              <p className={styles.error} role="alert">
                {transitionError}
              </p>
            )}
          </div>
        )}
      </section>

      {/* Comments */}
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>
          Comments {!loadingComments && `(${comments.length})`}
        </h3>

        {loadingComments && <p className={styles.muted}>Loading comments…</p>}
        {commentsError && (
          <p className={styles.error} role="alert">
            Failed to load comments: {commentsError}
          </p>
        )}

        {!loadingComments && !commentsError && comments.length === 0 && (
          <p className={styles.empty}>No comments yet.</p>
        )}

        {!loadingComments && comments.length > 0 && (
          <ul className={styles.commentList} aria-label="Comments">
            {comments.map((c) => (
              <li key={c.id} className={styles.comment}>
                <div className={styles.commentMeta}>
                  <span className={styles.commentId}>#{c.id.slice(0, 8)}</span>
                  <span className={styles.commentDate}>
                    {new Date(c.created_at).toLocaleString()}
                  </span>
                </div>
                <p className={styles.commentBody}>{c.body}</p>
              </li>
            ))}
          </ul>
        )}

        {/* Add comment form */}
        <form onSubmit={handleAddComment} className={styles.commentForm} noValidate>
          <label htmlFor="comment-body" className={styles.label}>
            Add a comment
          </label>
          <textarea
            id="comment-body"
            className={`${styles.textarea} ${commentClientError ? styles.textareaError : ''}`}
            value={commentBody}
            onChange={(e) => { setCommentBody(e.target.value); setCommentClientError(null) }}
            placeholder="Write a comment…"
            rows={3}
            disabled={submittingComment}
            aria-describedby={
              commentClientError || commentSubmitError ? 'comment-error' : undefined
            }
          />
          {(commentClientError || commentSubmitError) && (
            <p id="comment-error" className={styles.error} role="alert">
              {commentClientError ?? commentSubmitError}
            </p>
          )}
          <button
            type="submit"
            className={styles.commentSubmit}
            disabled={submittingComment}
            aria-busy={submittingComment}
          >
            {submittingComment ? 'Posting…' : 'Post Comment'}
          </button>
        </form>
      </section>
    </article>
  )
}
