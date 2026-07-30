import Link from 'next/link'
import { Upload, ScanSearch } from 'lucide-react'
import { PageHeader } from '@/components/portal/page-header'
import { StatCards } from '@/components/dashboard/stat-cards'
import { RecentActivities } from '@/components/dashboard/recent-activities'
import { FraudHeatmap } from '@/components/dashboard/fraud-heatmap'
import {
  FraudTrendChart,
  RiskDistributionChart,
  VendorAnalysisChart,
} from '@/components/dashboard/dashboard-charts'
import { Button } from '@/components/ui/button'

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Financial Intelligence Dashboard"
        description="Overview of fraud detection activity across the organisation."
        breadcrumb={['Home', 'Dashboard']}
        actions={
          <>
            <Button
              variant="outline"
              size="lg"
              nativeButton={false}
              render={<Link href="/analysis" />}
            >
              <ScanSearch className="size-4" />
              View Analysis
            </Button>
            <Button size="lg" nativeButton={false} render={<Link href="/upload" />}>
              <Upload className="size-4" />
              Upload Document
            </Button>
          </>
        }
      />

      <div className="space-y-4 p-4 sm:p-6">
        <StatCards />

        <FraudHeatmap />

        <div className="grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <FraudTrendChart />
          </div>
          <RiskDistributionChart />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <VendorAnalysisChart />
          </div>
          <RecentActivities />
        </div>
      </div>
    </>
  )
}
