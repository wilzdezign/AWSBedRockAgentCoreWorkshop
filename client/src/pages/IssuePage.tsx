import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { IssueDetail } from '../components/IssueDetail'
import { Comments } from '../components/Comments'
import { StatusSummary } from '../components/StatusSummary'

export function IssuePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [summaryKey, setSummaryKey] = useState(0)

  if (!id) {
    navigate('/')
    return null
  }

  return (
    <div className="page-layout">
      <aside className="page-layout__sidebar">
        <StatusSummary refreshKey={summaryKey} />
      </aside>
      <main className="page-layout__main">
        <IssueDetail issueId={id} onStatusChange={() => setSummaryKey((k) => k + 1)} />
        <hr className="divider" />
        <Comments issueId={id} />
      </main>
    </div>
  )
}
