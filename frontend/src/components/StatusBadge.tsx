import type { IssueStatus } from '@/types'
import { STATUS_LABELS } from '@/types'
import styles from './StatusBadge.module.css'

interface Props {
  status: IssueStatus
}

export function StatusBadge({ status }: Props) {
  return (
    <span className={`${styles.badge} ${styles[status.replace('_', '-')]}`}>
      {STATUS_LABELS[status]}
    </span>
  )
}
