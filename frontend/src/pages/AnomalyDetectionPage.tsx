import React from 'react'

export const AnomalyDetectionPage: React.FC = () => {
  return (
    <div className="space-y-6 pb-12">
      <div className="pb-2">
        <h1 className="font-heading font-bold text-2xl text-[#F3F4F6] tracking-tight">
          Anomaly Detection
        </h1>
        <p className="text-xs text-[#9CA3AF] mt-1 font-sans">
          Multi-dimensional outlier detection across physical sensor streams
        </p>
      </div>

      <div className="bg-[#111419] hairline-box rounded-xl p-8">
        <div className="py-16 text-center max-w-md mx-auto space-y-3">
          <div className="inline-block text-[11px] font-mono px-2.5 py-1 rounded bg-white/[0.04] text-[#9CA3AF] hairline-box">
            Model Status: Not Configured
          </div>
          <div className="font-heading font-medium text-base text-[#F3F4F6]">
            Anomaly Detection Engine Offline
          </div>
          <p className="text-xs text-[#6B7280] leading-relaxed">
            Outlier identification algorithms will be integrated in future phases. No fake alerts are produced.
          </p>
        </div>
      </div>
    </div>
  )
}
