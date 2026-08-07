interface Props {
  label?: string
}

export function LoadingSpinner({ label = 'Loading…' }: Props) {
  return (
    <div className="loading-spinner" role="status" aria-live="polite">
      <div className="loading-spinner__ring" aria-hidden="true" />
      <span className="loading-spinner__label">{label}</span>
    </div>
  )
}
