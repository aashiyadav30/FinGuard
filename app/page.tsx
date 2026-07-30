import Link from 'next/link'
import {
  ShieldCheck,
  Landmark,
  Lock,
  User,
  Info,
  ArrowRight,
} from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col bg-background">
      {/* Top government band */}
      <div className="bg-navy text-navy-foreground">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
          <Landmark className="size-4" aria-hidden="true" />
          <p className="text-xs">
            An official financial intelligence platform · Secure Government
            Gateway
          </p>
          <span className="ml-auto hidden text-xs text-white/70 sm:block">
            GIGW Compliant
          </span>
        </div>
      </div>

      {/* Masthead */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4">
          <div className="flex size-11 items-center justify-center rounded-md bg-navy">
            <ShieldCheck className="size-6 text-white" aria-hidden="true" />
          </div>
          <div>
            <p className="text-lg font-bold leading-tight text-navy">
              FinGuard
            </p>
            <p className="text-xs text-muted-foreground">
              Intelligent Financial Fraud Detection Portal
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-8 px-4 py-10 lg:grid-cols-2">
        {/* Left: information */}
        <section className="order-2 lg:order-1">
          <h1 className="text-2xl font-bold tracking-tight text-navy text-balance sm:text-3xl">
            Multi-Agent AI for Invoice & Payment Fraud Detection
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
            A secure portal for SMEs, enterprises, banks and finance teams to
            detect invoice fraud, duplicate invoices, suspicious vendors and
            financial risks using an auditable multi-agent AI system powered by
            LangGraph.
          </p>

          <dl className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              { k: '12,480+', v: 'Documents Analysed' },
              { k: '₹ 8.42 Cr', v: 'Fraud Prevented' },
              { k: '99.2%', v: 'Model Uptime' },
            ].map((s) => (
              <div
                key={s.v}
                className="rounded-md border border-border bg-card p-3"
              >
                <dt className="text-lg font-bold text-primary">{s.k}</dt>
                <dd className="text-xs text-muted-foreground">{s.v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex items-start gap-2 rounded-md border border-border bg-accent/50 p-3">
            <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <p className="text-xs leading-relaxed text-foreground">
              Access is restricted to authorised officers. All activity on this
              portal is monitored and recorded for audit purposes under
              applicable financial regulations.
            </p>
          </div>
        </section>

        {/* Right: login card */}
        <section className="order-1 lg:order-2">
          <div className="mx-auto w-full max-w-md rounded-lg border border-border bg-card shadow-sm">
            <div className="border-b border-border px-6 py-4">
              <h2 className="text-base font-bold text-navy">Officer Sign In</h2>
              <p className="text-xs text-muted-foreground">
                Enter your credentials to access the portal
              </p>
            </div>

            <form className="space-y-4 px-6 py-5" action="/dashboard">
              <div className="space-y-1.5">
                <label
                  htmlFor="userid"
                  className="text-sm font-medium text-foreground"
                >
                  User ID / Official Email
                </label>
                <div className="flex items-center rounded-md border border-input bg-background focus-within:ring-2 focus-within:ring-ring">
                  <User className="ml-3 size-4 text-muted-foreground" aria-hidden="true" />
                  <input
                    id="userid"
                    name="userid"
                    type="text"
                    autoComplete="username"
                    defaultValue="analyst@finguard.gov.in"
                    className="w-full bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground"
                    placeholder="officer@department.gov.in"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="password"
                  className="text-sm font-medium text-foreground"
                >
                  Password
                </label>
                <div className="flex items-center rounded-md border border-input bg-background focus-within:ring-2 focus-within:ring-ring">
                  <Lock className="ml-3 size-4 text-muted-foreground" aria-hidden="true" />
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    defaultValue="demo-password"
                    className="w-full bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground"
                    placeholder="Enter your password"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs text-foreground">
                  <input
                    type="checkbox"
                    className="size-4 rounded border-input accent-[var(--primary)]"
                  />
                  Keep me signed in
                </label>
                <a href="#" className="text-xs font-medium text-primary hover:underline">
                  Forgot password?
                </a>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                nativeButton={false}
                render={<Link href="/dashboard" />}
              >
                Secure Sign In
                <ArrowRight className="size-4" />
              </Button>

              <p className="text-center text-[11px] text-muted-foreground">
                Protected by end-to-end encryption. Unauthorised access is a
                punishable offence.
              </p>
            </form>
          </div>
        </section>
      </div>

      <footer className="border-t border-border bg-navy py-4 text-center text-xs text-white/70">
        FinGuard · Singapore–India Fintech Initiative · © 2026. All rights
        reserved.
      </footer>
    </main>
  )
}
