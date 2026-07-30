import { PageHeader } from '@/components/portal/page-header'
import { ReportsView } from '@/components/reports/reports-view'

export default function ReportsPage() {
  return (
    <>
      <PageHeader
        title="Fraud Reports"
        description="Consolidated fraud assessment records with export options."
        breadcrumb={['Home', 'Fraud Reports']}
      />
      <div className="p-4 sm:p-6">
        <ReportsView />
      </div>
    </>
  )
}
