'use client'

import { FileSearch, ArrowRight, Eye } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

const similarCases = [
  { id: 'DOC-2026-0391', vendor: 'Orbit Traders Pvt. Ltd.', score: 89, similarity: 96, decision: 'Reject', diff: 'Matching invoice hash with swapped bank account details.' },
  { id: 'DOC-2026-0409', vendor: 'Orbit Traders Pvt. Ltd.', score: 74, similarity: 88, decision: 'Reject', diff: 'Duplicate total submitted across two separate business units.' },
  { id: 'DOC-2026-0352', vendor: 'Apex Infratech', score: 82, similarity: 81, decision: 'Escalate', diff: 'Tampered contract signature block metadata match.' }
]

export function SimilarCases() {
  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h3 className="text-sm font-bold text-navy flex items-center gap-2">
          <FileSearch className="size-4 text-primary" />
          Similar Historical Investigation Matches
        </h3>
        <span className="text-xs text-muted-foreground">Vector & Hash Matching</span>
      </div>

      <div className="divide-y divide-border">
        {similarCases.map((c) => (
          <div key={c.id} className="p-3 flex items-center justify-between gap-3 text-xs">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-foreground">{c.id}</span>
                <span className="text-muted-foreground">· {c.vendor}</span>
                <span className="rounded bg-primary/10 text-primary px-1.5 py-0.5 text-[10px] font-bold">
                  {c.similarity}% Similarity
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground mt-0.5">{c.diff}</p>
            </div>

            <Button
              variant="ghost"
              size="xs"
              nativeButton={false}
              render={<Link href={`/analysis?id=${c.id}`} />}
            >
              <Eye className="size-3.5" />
              Inspect
            </Button>
          </div>
        ))}
      </div>
    </div>
  )
}
