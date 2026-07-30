'use client'

import { MapPin, ShieldAlert, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'

const regionalData = [
  { zone: 'Zone-01 (Western Industrial Region)', riskLevel: 'high', flaggedCount: 42, totalValue: '₹ 3.12 Cr', color: 'bg-danger/20 border-danger/40 text-danger' },
  { zone: 'Zone-02 (Northern Commerce Hub)', riskLevel: 'medium', flaggedCount: 28, totalValue: '₹ 1.84 Cr', color: 'bg-warning/20 border-warning/40 text-warning' },
  { zone: 'Zone-03 (Southern Tech & Logistics)', riskLevel: 'low', flaggedCount: 9, totalValue: '₹ 45.2 L', color: 'bg-success/20 border-success/40 text-success' },
  { zone: 'Zone-04 (Eastern Trade & Export Corridor)', riskLevel: 'high', flaggedCount: 36, totalValue: '₹ 2.98 Cr', color: 'bg-danger/20 border-danger/40 text-danger' },
]

export function FraudHeatmap() {
  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div>
          <h3 className="text-sm font-bold text-navy flex items-center gap-2">
            <MapPin className="size-4 text-primary" />
            Regional Fraud Risk Heatmap
          </h3>
          <p className="text-xs text-muted-foreground">
            Risk concentration & flagged exposure by jurisdiction zone
          </p>
        </div>
        <span className="rounded bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
          Live Heatmap
        </span>
      </div>

      <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
        {regionalData.map((reg, idx) => (
          <div
            key={idx}
            className={cn('rounded-lg border p-3 flex items-start justify-between transition-colors', reg.color)}
          >
            <div>
              <p className="text-xs font-bold text-foreground">{reg.zone}</p>
              <div className="mt-2 flex items-center gap-3 text-[11px]">
                <span>Flagged Invoices: <strong className="text-foreground">{reg.flaggedCount}</strong></span>
                <span>Exposure: <strong className="text-foreground">{reg.totalValue}</strong></span>
              </div>
            </div>
            <span className={cn('rounded px-1.5 py-0.5 text-[10px] font-extrabold uppercase', reg.riskLevel === 'high' ? 'bg-danger text-white' : reg.riskLevel === 'medium' ? 'bg-warning text-white' : 'bg-success text-white')}>
              {reg.riskLevel}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
