'use client'

import Link from 'next/link'
import { Bell, Menu, LogOut, Landmark, ChevronDown, Check, ShieldAlert, AlertTriangle, Contrast } from 'lucide-react'
import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'

interface NotificationItem {
  id: string
  docId: string
  title: string
  message: string
  time: string
  unread: boolean
  level: 'high' | 'medium' | 'low'
}

const initialNotifications: NotificationItem[] = [
  {
    id: 'n1',
    docId: 'DOC-2026-0417',
    title: 'High Fraud Risk Flagged',
    message: 'Orbit Traders submitted a near-duplicate invoice with modified bank details.',
    time: '2 min ago',
    unread: true,
    level: 'high'
  },
  {
    id: 'n2',
    docId: 'DOC-2026-0414',
    title: 'Contract Signature Tampering',
    message: 'Apex Infratech contract shows post-signature metadata modifications.',
    time: '18 min ago',
    unread: true,
    level: 'high'
  },
  {
    id: 'n3',
    docId: 'DOC-2026-0416',
    title: 'Pending Manual Review',
    message: 'Meridian Supplies purchase order line items exceed PO ceiling.',
    time: '45 min ago',
    unread: true,
    level: 'medium'
  }
]

export function TopBar({ onMenuClick }: { onMenuClick: () => void }) {
  const [profileOpen, setProfileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications)

  useEffect(() => {
    // Check initial dark mode preference
    const isDark = document.documentElement.classList.contains('dark') || localStorage.getItem('theme') === 'dark'
    if (isDark) {
      document.documentElement.classList.add('dark')
      setIsDarkMode(true)
    }
  }, [])

  const toggleTheme = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
      setIsDarkMode(false)
    } else {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
      setIsDarkMode(true)
    }
  }

  const unreadCount = notifications.filter((n) => n.unread).length

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
  }

  const markAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)))
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-card px-4">
      <button
        type="button"
        onClick={onMenuClick}
        className="rounded-md p-2 text-foreground hover:bg-muted lg:hidden"
        aria-label="Open navigation"
      >
        <Menu className="size-5" />
      </button>

      <div className="flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-md border border-border bg-accent">
          <Landmark className="size-5 text-primary" aria-hidden="true" />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-bold text-navy sm:text-base">
            FinGuard
          </p>
          <p className="hidden text-[11px] text-muted-foreground sm:block">
            Financial Intelligence Portal
          </p>
        </div>
      </div>

      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <span className="hidden items-center gap-1.5 rounded-md border border-success/30 bg-success/10 px-2.5 py-1 text-xs font-medium text-success md:flex">
          <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
          System Operational
        </span>

        {/* CONTRAST CIRCLE THEME TOGGLE */}
        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-md p-2 text-foreground hover:bg-muted transition-colors"
          aria-label="Toggle Light / Dark Mode"
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          <Contrast className="size-5" />
        </button>

        {/* NOTIFICATION BELL DROPDOWN */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((v) => !v)
              setProfileOpen(false)
            }}
            className="relative rounded-md p-2 text-foreground hover:bg-muted"
            aria-label="Notifications"
            aria-haspopup="true"
            aria-expanded={notifOpen}
          >
            <Bell className="size-5" />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-danger text-[9px] font-bold text-danger-foreground">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div
              className="absolute right-0 mt-2 w-80 sm:w-96 rounded-lg border border-border bg-popover p-0 shadow-lg z-50 overflow-hidden"
              role="dialog"
            >
              <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-3">
                <div className="flex items-center gap-2">
                  <Bell className="size-4 text-primary" />
                  <span className="text-sm font-bold text-navy">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                  >
                    <Check className="size-3" />
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-border">
                {notifications.map((n) => (
                  <Link
                    key={n.id}
                    href={`/analysis?id=${n.docId}`}
                    onClick={() => {
                      markAsRead(n.id)
                      setNotifOpen(false)
                    }}
                    className={cn(
                      'flex items-start gap-3 p-3 text-left transition-colors hover:bg-muted/50 block',
                      n.unread ? 'bg-accent/20' : 'bg-transparent',
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md text-xs font-bold',
                        n.level === 'high'
                          ? 'bg-danger/10 text-danger'
                          : 'bg-warning/10 text-warning',
                      )}
                    >
                      {n.level === 'high' ? (
                        <ShieldAlert className="size-4" />
                      ) : (
                        <AlertTriangle className="size-4" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-foreground truncate">
                          {n.title}
                        </p>
                        <span className="text-[10px] text-muted-foreground shrink-0">
                          {n.time}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-muted-foreground leading-relaxed line-clamp-2">
                        {n.message}
                      </p>
                    </div>
                  </Link>
                ))}
                {notifications.length === 0 && (
                  <div className="p-6 text-center text-xs text-muted-foreground">
                    No active notifications.
                  </div>
                )}
              </div>

              <div className="border-t border-border bg-card p-2 text-center">
                <Link
                  href="/reports"
                  onClick={() => setNotifOpen(false)}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  View All Fraud Assessment Reports →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* PROFILE MENU DROPDOWN */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((v) => !v)
              setNotifOpen(false)
            }}
            className="flex items-center gap-2 rounded-md border border-border px-2 py-1.5 hover:bg-muted"
            aria-haspopup="menu"
            aria-expanded={profileOpen}
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              AN
            </span>
            <span className="hidden text-left leading-tight sm:block">
              <span className="block text-xs font-semibold text-foreground">
                A. Nair
              </span>
              <span className="block text-[11px] text-muted-foreground">
                Analyst · Zone-04
              </span>
            </span>
            <ChevronDown className="hidden size-4 text-muted-foreground sm:block" />
          </button>

          {profileOpen && (
            <div
              className="absolute right-0 mt-2 w-52 rounded-md border border-border bg-popover p-1 shadow-md z-50"
              role="menu"
            >
              <div className="px-3 py-2">
                <p className="text-sm font-semibold text-foreground">A. Nair</p>
                <p className="text-xs text-muted-foreground">
                  analyst@finguard.gov.in
                </p>
              </div>
              <div className="my-1 h-px bg-border" />
              <Link
                href="/settings"
                onClick={() => setProfileOpen(false)}
                className="block rounded px-3 py-2 text-sm text-foreground hover:bg-muted"
                role="menuitem"
              >
                Account Settings
              </Link>
              <Link
                href="/"
                className="flex items-center gap-2 rounded px-3 py-2 text-sm text-danger hover:bg-danger/10"
                role="menuitem"
              >
                <LogOut className="size-4" />
                Sign Out
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
