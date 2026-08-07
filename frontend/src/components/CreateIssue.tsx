import { useState, type FormEvent } from 'react'
import { createIssue } from '@/api/client'
import type { Issue } from '@/types'
import styles from './CreateIssue.module.css'

interface Props {
  onCreated: (issue: Issue) => void
}

export function CreateIssue({ onCreated }: Props) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [clientError, setClientError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setClientError(null)

    // Client-side guard: title must not be empty
    if (!title.trim()) {
      setClientError('Title is required and cannot be empty.')
      return
    }

    setSubmitting(true)
    try {
      const issue = await createIssue(title.trim(), description.trim())
      onCreated(issue)
      setTitle('')
      setDescription('')
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setSubmitting(false)
    }
  }

  const displayError = clientError ?? error

  return (
    <section className={styles.root}>
      <h2 className={styles.heading}>New Issue</h2>
      <form onSubmit={handleSubmit} noValidate className={styles.form}>
        <div className={styles.field}>
          <label htmlFor="create-title" className={styles.label}>
            Title <span className={styles.required} aria-hidden="true">*</span>
          </label>
          <input
            id="create-title"
            type="text"
            className={`${styles.input} ${clientError ? styles.inputError : ''}`}
            value={title}
            onChange={(e) => { setTitle(e.target.value); setClientError(null) }}
            placeholder="Brief description of the issue"
            aria-required="true"
            aria-describedby={displayError ? 'create-error' : undefined}
            disabled={submitting}
            autoComplete="off"
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="create-description" className={styles.label}>
            Description
          </label>
          <textarea
            id="create-description"
            className={styles.textarea}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Additional details (optional)"
            rows={4}
            disabled={submitting}
          />
        </div>

        {displayError && (
          <p id="create-error" className={styles.error} role="alert">
            {displayError}
          </p>
        )}

        <button
          type="submit"
          className={styles.submit}
          disabled={submitting}
          aria-busy={submitting}
        >
          {submitting ? 'Creating…' : 'Create Issue'}
        </button>
      </form>
    </section>
  )
}
