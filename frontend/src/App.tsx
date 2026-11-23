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
    title: 'Equipment Overview',
    subtitle: 'Precision machinery workspace and telemetry command console',
  },
  machines: {
    title: 'Equipment Fleet',
    subtitle: 'Machinery registry and facility installation directory',
  },
  analytics: {
    title: 'Sensor Analytics',
    subtitle: 'Time-series sensor telemetry and historical trends',
  },
  predictive: {
    title: 'Predictive Maintenance',
    subtitle: 'Machine learning failure prediction and component degradation classification',
  },
  anomaly: {
    title: 'Anomaly Detection',
    subtitle: 'Unsupervised multi-variable telemetry outlier identification',
  },
  maintenance: {
    title: 'Maintenance Operations',
    subtitle: 'Work order management and preventative service schedules',
  },
  alerts: {
    title: 'Operational Alerts',
    subtitle: 'Deterministic rule-based alarms and acknowledgment ledger',
  },
  settings: {
    title: 'System Settings',
    subtitle: 'Runtime environment configuration and service diagnostics',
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

  const handleSelectNav = (key: string) => {
    const validKey = key as NavItemKey
    if (PAGE_METADATA[validKey]) {
      setCurrentNav(validKey)
      window.location.hash = validKey
    }
  }

  const meta = PAGE_METADATA[currentNav]

  const renderActivePage = () => {
    switch (currentNav) {
      case 'overview':
        return <OverviewPage onNavigate={handleSelectNav} />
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
        return <OverviewPage onNavigate={handleSelectNav} />
    }
  }

  return (
    <AppLayout
      currentNav={currentNav}
      onSelectNav={(key) => handleSelectNav(key)}
      pageTitle={meta.title}
      pageSubtitle={meta.subtitle}
    >
      {renderActivePage()}
    </AppLayout>
  )
}
