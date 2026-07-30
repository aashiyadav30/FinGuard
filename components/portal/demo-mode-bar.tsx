'use client'

import { useState, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Play, Pause, Sparkles, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function DemoModeBar() {
  const [active, setActive] = useState(false)
  const [step, setStep] = useState<number>(0)
  const router = useRouter()
  const pathname = usePathname()

  const steps = [
    { title: '1. Dashboard Overview', desc: 'Inspect enterprise fraud metrics & vendor rankings', route: '/dashboard' },
    { title: '2. Document Upload', desc: 'Select sample invoice to trigger multi-agent pipeline', route: '/upload' },
    { title: '3. Multi-Agent Reasoning', desc: 'Watch LangGraph 4 agents stream live execution steps', route: '/upload' },
    { title: '4. AI Fraud Analysis', desc: 'Inspect Explainability Panel & Risk Meter score', route: '/analysis?id=DOC-2026-0417' },
    { title: '5. Consolidated Reports', desc: 'Export tabular assessment records in CSV/JSON/PDF', route: '/reports' },
  ]

  useEffect(() => {
    let timer: NodeJS.Timeout
    if (active) {
      const currentStepObj = steps[step]
      if (pathname !== currentStepObj.route && !pathname.includes(currentStepObj.route.split('?')[0])) {
        router.push(currentStepObj.route)
      }

      timer = setTimeout(() => {
        if (step < steps.length - 1) {
          setStep((prev) => prev + 1)
        } else {
          setActive(false)
          setStep(0)
        }
      }, 12000) // 12 seconds per phase = 60s total walkthrough
    }

    return () => clearTimeout(timer)
  }, [active, step, pathname, router])

  const toggleDemoMode = () => {
    if (active) {
      setActive(false)
      setStep(0)
    } else {
      setActive(true)
      setStep(0)
      router.push('/dashboard')
    }
  }

  return (
    <div className="border-b border-primary/20 bg-gradient-to-r from-primary/10 via-accent/30 to-primary/10 px-4 py-2 text-xs">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
            <Sparkles className="size-3.5" />
          </span>
          <div>
            <span className="font-bold text-navy">Interactive Demo Mode</span>
            <span className="ml-2 hidden sm:inline text-muted-foreground">
              Automated 60-second guided system walkthrough
            </span>
          </div>
        </div>

        {active && (
          <div className="flex items-center gap-2 overflow-x-auto font-medium text-foreground">
            {steps.map((s, idx) => (
              <span
                key={idx}
                className={cn(
                  'flex items-center gap-1 rounded px-2 py-1 text-[11px] transition-colors',
                  idx === step
                    ? 'bg-primary text-primary-foreground font-bold animate-pulse'
                    : idx < step
                      ? 'bg-success/10 text-success'
                      : 'bg-muted/50 text-muted-foreground',
                )}
              >
                {idx < step ? <CheckCircle2 className="size-3" /> : null}
                {s.title}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 shrink-0">
          <Button
            size="xs"
            variant={active ? 'destructive' : 'default'}
            onClick={toggleDemoMode}
            className="gap-1 font-semibold"
          >
            {active ? (
              <>
                <Pause className="size-3" />
                Stop Demo
              </>
            ) : (
              <>
                <Play className="size-3 fill-current" />
                Start 60s Auto-Demo
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
