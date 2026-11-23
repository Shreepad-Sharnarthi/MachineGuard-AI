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
import { DiagnosticsModal } from './components/common/DiagnosticsModal'
import { useBackendHealth } from './hooks/useBackendHealth'

interface PageMeta {
  title: string
  subtitle: string
}

const PAGE_METADATA: Record<NavItemKey, PageMeta> = {
  overview: {
    title: 'Operations Overview',
    subtitle: 'Equipment intelligence and monitoring workspace',
  },
  machines: {
    title: 'Equipment Fleet',
    subtitle: 'Industrial machinery registry & physical installation topology',
  },
  analytics: {
    title: 'Sensor Analytics',
    subtitle: 'Real-time & historical multi-variable telemetry inspection',
  },
  predictive: {
    title: 'Predictive Maintenance',
    subtitle: 'Model inference pipeline & failure classification engine',
  },
  anomaly: {
    title: 'Anomaly Detection',
    subtitle: 'Unsupervised telemetry outlier detection & sensitivity controls',
  },
  maintenance: {
    title: 'Maintenance Operations',
    subtitle: 'Work order management, preventative schedules & service logs',
  },
  alerts: {
    title: 'Operational Alerts',
    subtitle: 'Deterministic rule-based alarms & acknowledgment ledger',
  },
  settings: {
    title: 'System Settings',
    subtitle: 'Runtime environment configuration, network bindings & diagnostics',
  },
}

export default function App() {
  const [currentNav, setCurrentNav] = useState<NavItemKey>('overview')
  const [diagnosticsModalOpen, setDiagnosticsModalOpen] = useState<boolean>(false)

  // Listen to hash for deep-linking support (e.g. #machines, #analytics)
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

  const {
    data: healthData,
    latencyMs,
    loading,
    error,
    lastChecked,
    refetch,
  } = useBackendHealth(12000)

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
        return <SettingsPage onOpenDiagnostics={() => setDiagnosticsModalOpen(true)} />
      default:
        return <OverviewPage />
    }
  }

  return (
    <>
      <AppLayout
        currentNav={currentNav}
        onSelectNav={handleSelectNav}
        pageTitle={meta.title}
        pageSubtitle={meta.subtitle}
      >
        {renderActivePage()}
      </AppLayout>

      {/* Diagnostics slide-over available anywhere from header or settings */}
      <DiagnosticsModal
        isOpen={diagnosticsModalOpen}
        onClose={() => setDiagnosticsModalOpen(false)}
        healthData={healthData}
        latencyMs={latencyMs}
        loading={loading}
        error={error}
        lastChecked={lastChecked}
        onRefresh={refetch}
      />
    </>
  )
}
