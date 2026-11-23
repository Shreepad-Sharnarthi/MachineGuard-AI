import React from 'react'
import { Radio } from 'lucide-react'
import { EmptyState } from '../components/common/EmptyState'

export const AnomalyDetectionPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="bg-[#0F1216] border border-[#21262D] rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-[#161B22] border border-[#21262D] flex items-center justify-center text-[#00E5FF] shrink-0">
            <Radio className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-heading font-bold text-base text-[#F0F6FC]">
                Unsupervised Anomaly Detection Pipeline
              </h3>
              <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30">
                Model Not Configured
              </span>
            </div>
            <p className="text-xs text-[#8B949E] mt-1.5 leading-relaxed max-w-3xl">
              Real-time multi-dimensional outlier detection for thermal spikes, rotational vibration anomalies, and rapid tool wear decay. 
              The backend endpoint (<code className="text-[#00E5FF]">/api/v1/ml/anomaly-detect</code>) is structured and will be connected upon user model training.
            </p>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-[#21262D]">
          <EmptyState
            icon={Radio}
            title="Zero Outliers Flagged (Model Offline)"
            description="Anomaly scoring algorithms (Isolation Forest, Autoencoders, or One-Class SVM) will be implemented as part of your hands-on ML exercises."
            technicalNote="backend/app/ml/service.py: detect_anomaly() raises NotImplementedError"
          />
        </div>
      </div>
    </div>
  )
}
