export interface HealthResponse {
  status: string
  app_name: string
  version: string
  environment: string
  timestamp: string
}

export type MachineStatus = 'active' | 'offline' | 'maintenance' | 'retired'

export interface MachineSummary {
  id: string
  name: string
  type: string
  location: string
  status: MachineStatus
  lastReadingTimestamp?: string
}

export interface MetricCardData {
  title: string
  value: string | number
  statusLabel?: string
  statusTone?: 'neutral' | 'active' | 'warning' | 'alert'
  caption: string
  iconName: string
}

export interface OperationalAlertItem {
  id: string
  machineId: string
  alertType: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  description: string
  source: string
  timestamp: string
}

export interface TelemetryChannel {
  id: string
  name: string
  metric: string
  unit: string
  standardRange: string
  status: 'awaiting_stream' | 'streaming' | 'offline'
}
