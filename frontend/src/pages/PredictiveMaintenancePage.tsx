import React from 'react'

export const PredictiveMaintenancePage: React.FC = () => {
  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="font-heading font-bold text-2xl text-slate-900 tracking-tight">
          Predictive Maintenance
        </h1>
        <p className="text-xs text-slate-500 mt-1 font-sans">
          Machine learning failure prediction and component degradation classification
        </p>
      </div>

      <div className="bg-white border border-slate-200/90 rounded-xl p-8 shadow-subtle">
        <div className="py-16 text-center max-w-md mx-auto space-y-3">
          <div className="inline-block text-[11px] font-mono font-medium px-2.5 py-1 rounded bg-amber-50 text-amber-700 border border-amber-200">
            Model Status: Not Configured
          </div>
          <div className="font-heading font-bold text-lg text-slate-900">
            Predictive Model Offline
          </div>
          <p className="text-xs text-slate-500 leading-relaxed font-sans">
            Inference endpoints return HTTP 503 until a machine learning model is trained and deployed. 
            No synthetic predictions or simulated probabilities are generated.
          </p>
        </div>
      </div>
    </div>
  )
}
