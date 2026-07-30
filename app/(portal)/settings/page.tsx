import { PageHeader } from '@/components/portal/page-header'
import { SettingsView } from '@/components/settings/settings-view'

export default function SettingsPage() {
  return (
    <>
      <PageHeader
        title="Settings"
        description="Manage your profile, detection thresholds and portal preferences."
        breadcrumb={['Home', 'Settings']}
      />
      <div className="p-4 sm:p-6">
        <SettingsView />
      </div>
    </>
  )
}
