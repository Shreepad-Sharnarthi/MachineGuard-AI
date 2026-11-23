import React, { useState } from 'react'
import { Sidebar, NavItemKey } from './Sidebar'
import { Header } from './Header'
import { DiagnosticsModal } from '../common/DiagnosticsModal'
import { useBackendHealth } from '../../hooks/useBackendHealth'

interface AppLayoutProps {
  currentNav: NavItemKey
  onSelectNav: (key: NavItemKey) => void
  children: React.ReactNode
  pageTitle: string
  pageSubtitle: string
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  currentNav,
  onSelectNav,
  children,
  pageTitle,
  pageSubtitle,
}) => {
  const [collapsed, setCollapsed] = useState<boolean>(false)
  const [diagnosticsOpen, setDiagnosticsOpen] = useState<boolean>(false)

  const {
    data: healthData,
    latencyMs,
    loading,
    error,
    lastChecked,
    refetch,
    isOnline,
  } = useBackendHealth(12000)

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#090A0D] text-[#C9D1D9]">
      {/* Sidebar */}
      <Sidebar
        currentNav={currentNav}
        onSelectNav={onSelectNav}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed(!collapsed)}
        isOnline={isOnline}
        onOpenDiagnostics={() => setDiagnosticsOpen(true)}
      />

      {/* Main View Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          title={pageTitle}
          subtitle={pageSubtitle}
          isOnline={isOnline}
          latencyMs={latencyMs}
          loading={loading}
          onRefresh={refetch}
          onOpenDiagnostics={() => setDiagnosticsOpen(true)}
        />

        {/* Scrollable Page Body */}
        <main className="flex-1 overflow-y-auto p-6 bg-[#090A0D]">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>

      {/* Diagnostics Technical Slide-Over */}
      <DiagnosticsModal
        isOpen={diagnosticsOpen}
        onClose={() => setDiagnosticsOpen(false)}
        healthData={healthData}
        latencyMs={latencyMs}
        loading={loading}
        error={error}
        lastChecked={lastChecked}
        onRefresh={refetch}
      />
    </div>
  )
}
