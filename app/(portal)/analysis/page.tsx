import { PageHeader } from '@/components/portal/page-header'
import { AnalysisView } from '@/components/analysis/analysis-view'

export default function AnalysisPage() {
  return (
    <>
      <PageHeader
        title="AI Analysis Report"
        description="Detailed multi-agent fraud assessment for a submitted document."
        breadcrumb={['Home', 'AI Analysis']}
      />
      <div className="p-4 sm:p-6">
        <AnalysisView />
      </div>
    </>
  )
}
