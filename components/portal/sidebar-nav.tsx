'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Upload,
  ScanSearch,
  FileWarning,
  ClipboardList,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/upload', label: 'Upload Document', icon: Upload },
  { href: '/analysis', label: 'AI Analysis', icon: ScanSearch },
  { href: '/reports', label: 'Fraud Reports', icon: FileWarning },
  { href: '/audit', label: 'Audit Logs', icon: ClipboardList },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export function SidebarNav({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const pathname = usePathname()

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r transition-colors duration-200 lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0',
          'bg-[#0b5cad] text-white border-blue-600/30 dark:bg-[#0f172a] dark:border-slate-800',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center gap-2 border-b border-white/20 px-4">
          <div className="flex size-9 items-center justify-center rounded-md bg-white/20">
            <ShieldCheck className="size-5 text-white" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold tracking-wide text-white">FinGuard</p>
            <p className="text-[11px] text-white/80">Financial Intelligence</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto rounded p-1 text-white/80 hover:bg-white/10 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3" aria-label="Primary">
          <p className="px-3 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-wider text-white/60">
            Main Menu
          </p>
          <ul className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(item.href + '/')
              const Icon = item.icon
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                      active
                        ? 'bg-white text-[#0b5cad] font-bold shadow-xs dark:bg-sky-500 dark:text-slate-950'
                        : 'text-white/90 hover:bg-white/15 hover:text-white',
                    )}
                    aria-current={active ? 'page' : undefined}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="border-t border-white/20 p-4 text-[11px] text-white/70">
          <p className="font-semibold text-white">Secure Session</p>
          <p>Multi-Agent Engine v2.4 · LangGraph</p>
        </div>
      </aside>
    </>
  )
}
