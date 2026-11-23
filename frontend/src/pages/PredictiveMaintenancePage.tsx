import React from 'react'
import { BrainCircuit } from 'lucide-react'
import { EmptyState } from '../components/common/EmptyState'

export const PredictiveMaintenancePage: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Prominent Architectural Model Status Banner */}
      <div className="bg-[#0F1216] border border-[#21262D] rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-[#161B22] border border-[#21262D] flex items-center justify-center text-[#00E5FF] shrink-0">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-heading font-bold text-base text-[#F0F6FC]">
                Predictive Maintenance Engine
              </h3>
              <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30">
                Model Not Configured
              </span>
            </div>
            <p className="text-xs text-[#8B949E] mt-1.5 leading-relaxed max-w-3xl">
              This module is strictly reserved for user-trained machine learning models. 
              The application intentionally avoids placeholder formulas, random probabilities, or synthetic predictions. 
              Inference endpoints (<code className="text-[#00E5FF]">/api/v1/ml/predict</code>) return HTTP 503 until a trained classifier is integrated in Phase 4.
            </p>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-[#21262D]">
          <EmptyState
            icon={BrainCircuit}
            title="ML Inference Pipeline Awaiting Model Artifacts"
            description="Once you train and place your scikit-learn or PyTorch weights into backend/app/ml/models/, prediction requests and failure probability curves will become active here."
            technicalNote="backend/app/ml/service.py: predict_failure() raises NotImplementedError"
          />
        </div>
      </div>
    </div>
  )
}
