import { PageHeader } from '@/components/portal/page-header'
import { UploadWorkflow } from '@/components/upload/upload-workflow'

export default function UploadPage() {
  return (
    <>
      <PageHeader
        title="Upload &amp; Analyse Document"
        description="Submit a financial document for automated multi-agent fraud analysis."
        breadcrumb={['Home', 'Upload Document']}
      />
      <div className="p-4 sm:p-6">
        <UploadWorkflow />
      </div>
    </>
  )
}
