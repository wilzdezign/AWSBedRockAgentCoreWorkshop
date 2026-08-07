import type { IssueStatus } from '../types'
import { STATUS_LABELS } from '../types'

interface Props {
  status: IssueStatus
}

export function StatusBadge({ status }: Props) {
  return (
    <span className={`status-badge status-badge--${status}`}>
      {STATUS_LABELS[status]}
    </span>
  )
}
