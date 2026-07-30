import { PageHeader } from '@/components/portal/page-header'
import { AuditView } from '@/components/audit/audit-view'

export default function AuditPage() {
  return (
    <>
      <PageHeader
        title="Audit Logs"
        description="Searchable history of all fraud detection decisions and reviews."
        breadcrumb={['Home', 'Audit Logs']}
      />
      <div className="p-4 sm:p-6">
        <AuditView />
      </div>
    </>
  )
}
