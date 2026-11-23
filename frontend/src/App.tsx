import { useState, useEffect } from 'react'
import { AppLayout } from './components/layout/AppLayout'
import { NavItemKey } from './components/layout/Sidebar'
import { OverviewPage } from './pages/OverviewPage'
import { MachinesPage } from './pages/MachinesPage'
import { SensorAnalyticsPage } from './pages/SensorAnalyticsPage'
import { PredictiveMaintenancePage } from './pages/PredictiveMaintenancePage'
import { AnomalyDetectionPage } from './pages/AnomalyDetectionPage'
import { MaintenancePage } from './pages/MaintenancePage'
import { AlertsPage } from './pages/AlertsPage'
import { SettingsPage } from './pages/SettingsPage'

interface PageMeta {
  title: string
  subtitle: string
}

const PAGE_METADATA: Record<NavItemKey, PageMeta> = {
  overview: {
    title: 'Overview',
    subtitle: 'Industrial equipment intelligence and monitoring',
  },
  machines: {
    title: 'Machines',
    subtitle: 'Equipment registry and physical fleet inventory',
  },
  analytics: {
    title: 'Sensor Analytics',
    subtitle: 'Time-series sensor telemetry and historical trends',
  },
  predictive: {
    title: 'Predictive Maintenance',
    subtitle: 'Machine learning failure predictions and forecasting',
  },
  anomaly: {
    title: 'Anomaly Detection',
    subtitle: 'Multi-dimensional sensor outlier identification',
  },
  maintenance: {
    title: 'Maintenance',
    subtitle: 'Service schedules, technician logs, and work orders',
  },
  alerts: {
    title: 'Alerts',
    subtitle: 'Operational alerts and deterministic system rules',
  },
  settings: {
    title: 'Settings',
    subtitle: 'System configuration, network topology, and diagnostics',
  },
}

export default function App() {
  const [currentNav, setCurrentNav] = useState<NavItemKey>('overview')

  // Hash-based deep link support
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '') as NavItemKey
      if (PAGE_METADATA[hash]) {
        setCurrentNav(hash)
      }
    }

    if (window.location.hash) {
      handleHashChange()
    }

    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  const handleSelectNav = (key: NavItemKey) => {
    setCurrentNav(key)
    window.location.hash = key
  }

  const meta = PAGE_METADATA[currentNav]

  const renderActivePage = () => {
    switch (currentNav) {
      case 'overview':
        return <OverviewPage />
      case 'machines':
        return <MachinesPage />
      case 'analytics':
        return <SensorAnalyticsPage />
      case 'predictive':
        return <PredictiveMaintenancePage />
      case 'anomaly':
        return <AnomalyDetectionPage />
      case 'maintenance':
        return <MaintenancePage />
      case 'alerts':
        return <AlertsPage />
      case 'settings':
        return <SettingsPage />
      default:
        return <OverviewPage />
    }
  }

  return (
    <AppLayout
      currentNav={currentNav}
      onSelectNav={handleSelectNav}
      pageTitle={meta.title}
      pageSubtitle={meta.subtitle}
    >
      {renderActivePage()}
    </AppLayout>
  )
}
