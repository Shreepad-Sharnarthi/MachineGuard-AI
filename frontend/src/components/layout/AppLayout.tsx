import React, { useState } from 'react'
import { Sidebar, NavItemKey } from './Sidebar'
import { Header } from './Header'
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
  const { isOnline } = useBackendHealth(15000)

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#090A0C] text-[#F3F4F6]">
      {/* Left Sidebar */}
      <Sidebar
        currentNav={currentNav}
        onSelectNav={onSelectNav}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed(!collapsed)}
        isOnline={isOnline}
      />

      {/* Main Workspace Shell */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          title={pageTitle}
          subtitle={pageSubtitle}
          isOnline={isOnline}
        />

        {/* Spacious, unconstrained main content area */}
        <main className="flex-1 overflow-y-auto px-8 py-8 bg-[#090A0C]">
          <div className="max-w-6xl mx-auto space-y-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
