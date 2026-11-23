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
      className={`relative z-20 flex flex-col h-screen bg-[#0F1319] border-r border-white/[0.08] transition-all duration-200 select-none ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-white/[0.08]">
        <MachineGuardLogo size={24} collapsed={collapsed} />
        {!collapsed && (
          <button
            onClick={onToggleCollapse}
            title="Collapse sidebar"
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/5 transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {collapsed && (
        <div className="py-2 flex justify-center border-b border-white/[0.08]">
          <button
            onClick={onToggleCollapse}
            title="Expand sidebar"
            className="p-1 text-slate-400 hover:text-white hover:bg-white/5 transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 py-5 px-3 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-mono tracking-widest uppercase text-slate-400 font-semibold">
          {!collapsed ? 'Control Center' : ''}
        </div>

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = currentNav === item.key

          return (
            <button
              key={item.key}
              onClick={() => onSelectNav(item.key)}
              title={collapsed ? item.label : undefined}
              className={`w-full group flex items-center rounded-lg transition-all text-xs font-medium ${
                collapsed ? 'justify-center p-2.5' : 'gap-3 px-3 py-2.5'
              } ${
                isActive
                  ? 'bg-blue-600/15 text-blue-400 font-semibold shadow-sm border border-blue-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 transition-colors ${
                  isActive ? 'text-blue-400' : 'text-slate-400 group-hover:text-slate-200'
                }`}
              />
              {!collapsed && (
                <span className="font-sans text-[13px] tracking-tight">{item.label}</span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Footer System Connectivity Info */}
      <div className="p-3.5 border-t border-white/[0.08] bg-[#0A0D12]">
        {!collapsed ? (
          <div className="flex items-center justify-between px-1 text-xs">
            <span className="text-[11px] font-sans text-slate-400">FastAPI Backend</span>
            <div className="flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  isOnline ? 'bg-teal-400 shadow-[0_0_8px_rgba(20,184,166,0.5)]' : 'bg-rose-500'
                }`}
              />
              <span className="font-mono text-[11px] text-slate-300">
                {isOnline ? 'Port 8002' : 'Offline'}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex justify-center py-1">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isOnline ? 'bg-teal-400' : 'bg-rose-500'
              }`}
              title={isOnline ? 'FastAPI Online (Port 8002)' : 'FastAPI Offline'}
            />
          </div>
        )}
      </div>
    </aside>
  )
}
