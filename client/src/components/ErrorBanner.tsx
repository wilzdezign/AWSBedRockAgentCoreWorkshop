interface Props {
  message: string
  code?: string
  onDismiss?: () => void
}

export function ErrorBanner({ message, code, onDismiss }: Props) {
  return (
    <div className="error-banner" role="alert">
      <div className="error-banner__content">
        <strong className="error-banner__message">{message}</strong>
        {code && <span className="error-banner__code">{code}</span>}
      </div>
      {onDismiss && (
        <button
          className="error-banner__dismiss"
          onClick={onDismiss}
          aria-label="Dismiss error"
        >
          ✕
        </button>
      )}
    </div>
  )
}
