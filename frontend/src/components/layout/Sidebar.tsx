import React from 'react'
import {
  LayoutDashboard,
  Cpu,
  LineChart,
  BrainCircuit,
  Radio,
  Wrench,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { MachineGuardLogo } from '../common/Logo'

export type NavItemKey =
  | 'overview'
  | 'machines'
  | 'analytics'
  | 'predictive'
  | 'anomaly'
  | 'maintenance'
  | 'alerts'
  | 'settings'

interface SidebarProps {
  currentNav: NavItemKey
  onSelectNav: (key: NavItemKey) => void
  collapsed: boolean
  onToggleCollapse: () => void
  isOnline: boolean
}

interface NavItemConfig {
  key: NavItemKey
  label: string
  icon: React.ComponentType<{ className?: string }>
}

const NAV_ITEMS: NavItemConfig[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'machines', label: 'Machines', icon: Cpu },
  { key: 'analytics', label: 'Sensor Analytics', icon: LineChart },
  { key: 'predictive', label: 'Predictive Maintenance', icon: BrainCircuit },
  { key: 'anomaly', label: 'Anomaly Detection', icon: Radio },
  { key: 'maintenance', label: 'Maintenance', icon: Wrench },
  { key: 'alerts', label: 'Alerts', icon: Bell },
  { key: 'settings', label: 'Settings', icon: Settings },
]

export const Sidebar: React.FC<SidebarProps> = ({
  currentNav,
  onSelectNav,
  collapsed,
  onToggleCollapse,
  isOnline,
}) => {
  return (
    <aside
      className={`relative z-20 flex flex-col h-screen bg-[#0D0F13] hairline-r transition-all duration-200 select-none ${
        collapsed ? 'w-16' : 'w-60'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between hairline-b">
        <MachineGuardLogo size={22} collapsed={collapsed} />
        {!collapsed && (
          <button
            onClick={onToggleCollapse}
            title="Collapse sidebar"
            className="p-1 rounded text-[#6B7280] hover:text-[#9CA3AF] hover:bg-white/[0.04] transition"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {collapsed && (
        <div className="py-2 flex justify-center hairline-b">
          <button
            onClick={onToggleCollapse}
            title="Expand sidebar"
            className="p-1 text-[#6B7280] hover:text-[#9CA3AF] hover:bg-white/[0.04] transition"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 py-5 px-2.5 space-y-1 overflow-y-auto">
        <div className="px-2.5 pb-2 text-[10px] font-mono tracking-widest uppercase text-[#6B7280]">
          {!collapsed ? 'Workspace' : ''}
        </div>

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = currentNav === item.key

          return (
            <button
              key={item.key}
              onClick={() => onSelectNav(item.key)}
              title={collapsed ? item.label : undefined}
              className={`w-full group flex items-center rounded-md transition-colors text-xs font-medium ${
                collapsed ? 'justify-center p-2' : 'gap-3 px-2.5 py-2'
              } ${
                isActive
                  ? 'bg-white/[0.06] text-[#F3F4F6] font-semibold'
                  : 'text-[#9CA3AF] hover:text-[#F3F4F6] hover:bg-white/[0.02]'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 transition-colors ${
                  isActive ? 'text-[#0EA5E9]' : 'text-[#6B7280] group-hover:text-[#9CA3AF]'
                }`}
              />
              {!collapsed && (
                <span className="font-sans text-[13px] tracking-tight">{item.label}</span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Minimal Footer Connectivity Status */}
      <div className="p-3 hairline-t bg-[#090A0C]/50">
        {!collapsed ? (
          <div className="flex items-center justify-between px-1.5 py-1 text-xs">
            <span className="text-[11px] font-sans text-[#6B7280]">Backend Service</span>
            <div className="flex items-center gap-1.5">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isOnline ? 'bg-emerald-400' : 'bg-rose-400'
                }`}
              />
              <span className="font-mono text-[11px] text-[#9CA3AF]">
                {isOnline ? '8002 Connected' : 'Offline'}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex justify-center py-1">
            <span
              className={`w-2 h-2 rounded-full ${
                isOnline ? 'bg-emerald-400' : 'bg-rose-400'
              }`}
              title={isOnline ? 'Backend Online (Port 8002)' : 'Backend Offline'}
            />
          </div>
        )}
      </div>
    </aside>
  )
}
