'use client'

import { useState } from 'react'
import { User, SlidersHorizontal, Bell, Cpu, ShieldCheck, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

function Section({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: typeof User
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <span className="flex size-9 items-center justify-center rounded-md bg-accent text-primary">
          <Icon className="size-4.5" aria-hidden="true" />
        </span>
        <div>
          <h3 className="text-sm font-bold text-navy">{title}</h3>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="p-4">{children}</div>
    </div>
  )
}

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-foreground">{label}</label>
      {children}
    </div>
  )
}

const inputCls =
  'w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'

function Toggle({
  label,
  description,
  defaultOn = false,
}: {
  label: string
  description: string
  defaultOn?: boolean
}) {
  const [on, setOn] = useState(defaultOn)
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => setOn((v) => !v)}
        className={cn(
          'relative h-5 w-9 shrink-0 rounded-full transition-colors',
          on ? 'bg-primary' : 'bg-input',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 size-4 rounded-full bg-white transition-transform',
            on ? 'translate-x-4' : 'translate-x-0.5',
          )}
        />
      </button>
    </div>
  )
}

export function SettingsView() {
  const [threshold, setThreshold] = useState(70)

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Section
        icon={User}
        title="Officer Profile"
        description="Your account and department details"
      >
        <div className="space-y-4">
          <Field label="Full Name">
            <input className={inputCls} defaultValue="A. Nair" />
          </Field>
          <Field label="Official Email">
            <input
              className={inputCls}
              defaultValue="analyst@finguard.gov.in"
              readOnly
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Designation">
              <input className={inputCls} defaultValue="Fraud Analyst" />
            </Field>
            <Field label="Zone">
              <select className={inputCls} defaultValue="Zone-04">
                <option>Zone-01</option>
                <option>Zone-02</option>
                <option>Zone-03</option>
                <option>Zone-04</option>
              </select>
            </Field>
          </div>
        </div>
      </Section>

      <Section
        icon={SlidersHorizontal}
        title="Detection Thresholds"
        description="Configure automated decision boundaries"
      >
        <div className="space-y-4">
          <Field label={`High-risk auto-reject threshold: ${threshold}`}>
            <input
              type="range"
              min={50}
              max={95}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="w-full accent-[var(--primary)]"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>50 (lenient)</span>
              <span>95 (strict)</span>
            </div>
          </Field>
          <Field label="Duplicate detection sensitivity">
            <select className={inputCls} defaultValue="High">
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </Field>
          <Field label="Manual review band (score)">
            <div className="grid grid-cols-2 gap-3">
              <input className={inputCls} defaultValue="40" />
              <input className={inputCls} defaultValue="69" />
            </div>
          </Field>
        </div>
      </Section>

      <Section
        icon={Cpu}
        title="AI Model Configuration"
        description="Multi-agent engine and provider settings"
      >
        <div className="space-y-4">
          <Field label="Reasoning Provider">
            <select className={inputCls} defaultValue="OpenAI GPT-4o">
              <option>OpenAI GPT-4o</option>
              <option>Google Gemini 1.5 Pro</option>
              <option>Groq Llama 3.1 70B</option>
            </select>
          </Field>
          <Field label="Orchestration Framework">
            <input className={inputCls} defaultValue="LangGraph v0.2" readOnly />
          </Field>
          <Toggle
            label="Explainable AI mode"
            description="Attach reasoning traces to every decision"
            defaultOn
          />
          <Toggle
            label="Human-in-the-loop escalation"
            description="Require officer sign-off on high-value cases"
            defaultOn
          />
        </div>
      </Section>

      <div className="space-y-4">
        <Section
          icon={Bell}
          title="Notifications"
          description="Choose how you are alerted"
        >
          <div className="divide-y divide-border">
            <Toggle
              label="High-risk email alerts"
              description="Immediate email on high-risk detections"
              defaultOn
            />
            <Toggle
              label="Daily digest"
              description="Summary of the day's fraud activity"
              defaultOn
            />
            <Toggle
              label="Vendor watchlist alerts"
              description="Notify when a flagged vendor resubmits"
            />
          </div>
        </Section>

        <Section
          icon={ShieldCheck}
          title="Security"
          description="Access and session controls"
        >
          <div className="divide-y divide-border">
            <Toggle
              label="Two-factor authentication"
              description="Require OTP on every sign in"
              defaultOn
            />
            <Toggle
              label="Restrict to office IP range"
              description="Block access outside the secure network"
            />
          </div>
        </Section>
      </div>

      <div className="flex justify-end gap-2 lg:col-span-2">
        <Button variant="outline">Reset</Button>
        <Button>
          <Save className="size-4" />
          Save Changes
        </Button>
      </div>
    </div>
  )
}
