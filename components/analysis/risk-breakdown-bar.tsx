'use client'

import { AlertTriangle, Plus, ShieldAlert } from 'lucide-react'
import { cn } from '@/lib/utils'

interface RiskBreakdownBarProps {
  score: number
  reasons?: string[]
}

export function RiskBreakdownBar({ score, reasons = [] }: RiskBreakdownBarProps) {
  const points = [
    { label: 'Duplicate Hash Match', pts: 30, color: 'bg-danger text-danger border-danger/30' },
    { label: 'Vendor Bank Account Swap', pts: 25, color: 'bg-danger text-danger border-danger/30' },
    { label: 'Document Tampering', pts: 25, color: 'bg-danger text-danger border-danger/30' },
    { label: 'Line Item PO Variance', pts: 20, color: 'bg-warning text-warning border-warning/30' },
    { label: 'GST Return Filing Delay', pts: 10, color: 'bg-warning text-warning border-warning/30' },
  ]

  return (
    <div className="rounded-lg border border-border bg-card p-4 space-y-3">
      <div className="flex items-center justify-between border-b border-border pb-2">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wide text-navy flex items-center gap-1.5">
            <ShieldAlert className="size-4 text-danger" />
            Additive Risk Score Breakdown
          </h4>
          <p className="text-[11px] text-muted-foreground">Rule engine point contributions summing to risk score</p>
        </div>
        <span className="text-lg font-black text-danger">{score}/100</span>
      </div>

      <div className="space-y-2">
        {points.map((p, idx) => (
          <div key={idx} className="flex items-center justify-between text-xs">
            <span className="text-foreground font-medium flex items-center gap-1">
              <Plus className="size-3 text-muted-foreground" />
              {p.label}
            </span>
            <span className={cn('rounded px-1.5 py-0.5 font-mono text-[10px] font-bold border', p.color)}>
              +{p.pts} Pts
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
