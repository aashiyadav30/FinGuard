'use client'

import { useState } from 'react'
import { SidebarNav } from '@/components/portal/sidebar-nav'
import { TopBar } from '@/components/portal/top-bar'
import { DemoModeBar } from '@/components/portal/demo-mode-bar'

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-background">
      <SidebarNav open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onMenuClick={() => setSidebarOpen(true)} />
        <DemoModeBar />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-border bg-card px-4 py-3 text-center text-xs text-muted-foreground sm:px-6">
          FinGuard · Financial Intelligence Platform · Singapore India Hackathon Prototype © 2026
        </footer>
      </div>
    </div>
  )
}
