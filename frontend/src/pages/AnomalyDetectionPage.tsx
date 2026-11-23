import React from 'react'

export const AnomalyDetectionPage: React.FC = () => {
  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="font-heading font-bold text-2xl text-slate-900 tracking-tight">
          Anomaly Detection
        </h1>
        <p className="text-xs text-slate-500 mt-1 font-sans">
          Unsupervised multi-variable telemetry outlier identification
        </p>
      </div>

      <div className="bg-white border border-slate-200/90 rounded-xl p-8 shadow-subtle">
        <div className="py-16 text-center max-w-md mx-auto space-y-3">
          <div className="inline-block text-[11px] font-mono font-medium px-2.5 py-1 rounded bg-amber-50 text-amber-700 border border-amber-200">
            Model Status: Not Configured
          </div>
          <div className="font-heading font-bold text-lg text-slate-900">
            Anomaly Detection Engine Offline
          </div>
          <p className="text-xs text-slate-500 leading-relaxed font-sans">
            Unsupervised outlier detection algorithms will be integrated in future phases. No fake alerts are produced.
          </p>
        </div>
      </div>
    </div>
  )
}
