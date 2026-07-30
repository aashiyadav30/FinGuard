'use client'

import { Cpu, CheckCircle2 } from 'lucide-react'

export function ConfidenceGauges({ confidence = 94 }: { confidence?: number }) {
  const stages = [
    { name: 'OCR Extraction', value: 98 },
    { name: 'Fraud Detection', value: confidence },
    { name: 'Risk Scoring', value: 91 },
    { name: 'Decision Engine', value: 96 },
  ]

  return (
    <div className="rounded-lg border border-border bg-card p-4 space-y-3">
      <div className="flex items-center justify-between border-b border-border pb-2">
        <h4 className="text-xs font-bold uppercase tracking-wide text-navy flex items-center gap-1.5">
          <Cpu className="size-4 text-primary" />
          Multi-Stage Model Confidence Gauges
        </h4>
        <span className="text-xs font-bold text-success flex items-center gap-1">
          <CheckCircle2 className="size-3.5" />
          High Confidence
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stages.map((st, idx) => (
          <div key={idx} className="rounded border border-border bg-muted/30 p-2.5 text-center">
            <span className="text-lg font-black text-navy">{st.value}%</span>
            <p className="text-[10px] text-muted-foreground mt-0.5">{st.name}</p>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${st.value}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
