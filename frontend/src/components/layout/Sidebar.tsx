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
  Terminal,
  Activity,
} from 'lucide-react'
import { MachineGuardLogo } from '../common/Logo'
import { StatusPill } from '../common/StatusPill'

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
  onOpenDiagnostics: () => void
}

interface NavConfig {
  key: NavItemKey
  label: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string
  badgeTone?: 'cyan' | 'warning' | 'neutral'
}

const NAV_ITEMS: NavConfig[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'machines', label: 'Machines', icon: Cpu },
  { key: 'analytics', label: 'Sensor Analytics', icon: LineChart },
  { key: 'predictive', label: 'Predictive Maint.', icon: BrainCircuit, badge: 'ML', badgeTone: 'neutral' },
  { key: 'anomaly', label: 'Anomaly Detection', icon: Radio, badge: 'AI', badgeTone: 'neutral' },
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
  onOpenDiagnostics,
}) => {
  return (
    <aside
      className={`relative z-20 flex flex-col h-screen bg-[#0F1216] border-r border-[#21262D] transition-all duration-200 select-none ${
        collapsed ? 'w-[68px]' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-[#21262D]">
        <MachineGuardLogo size={24} collapsed={collapsed} />
        {!collapsed && (
          <button
            onClick={onToggleCollapse}
            title="Collapse sidebar"
            className="p-1 rounded text-[#8B949E] hover:text-[#C9D1D9] hover:bg-[#161B22] transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {collapsed && (
        <div className="py-2 flex justify-center border-b border-[#21262D]">
          <button
            onClick={onToggleCollapse}
            title="Expand sidebar"
            className="p-1.5 rounded text-[#8B949E] hover:text-[#C9D1D9] hover:bg-[#161B22] transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-mono uppercase tracking-wider text-[#8B949E]">
          {!collapsed ? 'Telemetry & Ops' : 'Ops'}
        </div>

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = currentNav === item.key

          return (
            <button
              key={item.key}
              onClick={() => onSelectNav(item.key)}
              title={collapsed ? item.label : undefined}
              className={`w-full group flex items-center rounded-lg transition-colors text-xs font-medium ${
                collapsed ? 'justify-center px-0 py-2.5' : 'justify-between px-3 py-2'
              } ${
                isActive
                  ? 'bg-[#161B22] text-[#00E5FF] shadow-[inset_2px_0_0_#00E5FF] border border-[#21262D]'
                  : 'text-[#8B949E] hover:text-[#C9D1D9] hover:bg-[#161B22]/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? 'text-[#00E5FF]' : 'text-[#8B949E] group-hover:text-[#C9D1D9]'
                  }`}
                />
                {!collapsed && (
                  <span className="font-sans text-[13px] tracking-tight">{item.label}</span>
                )}
              </div>

              {!collapsed && item.badge && (
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#090A0D] text-[#8B949E] border border-[#21262D]">
                  {item.badge}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Footer System Connectivity Info */}
      <div className="p-3 border-t border-[#21262D] bg-[#090A0D]/50">
        {!collapsed ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono text-[#8B949E] flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-[#00E5FF]" /> API Link
              </span>
              <StatusPill
                label={isOnline ? 'PORT 8002' : 'OFFLINE'}
                tone={isOnline ? 'active' : 'offline'}
                size="sm"
              />
            </div>

            <button
              onClick={onOpenDiagnostics}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2 text-[11px] font-mono rounded bg-[#161B22] hover:bg-[#1C2128] text-[#8B949E] hover:text-[#00E5FF] border border-[#21262D] transition"
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Inspect Diagnostics</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
              }`}
              title={isOnline ? 'Backend Online: 8002' : 'Backend Offline'}
            />
            <button
              onClick={onOpenDiagnostics}
              title="System Diagnostics"
              className="p-1.5 rounded text-[#8B949E] hover:text-[#00E5FF] hover:bg-[#161B22] transition"
            >
              <Terminal className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}
