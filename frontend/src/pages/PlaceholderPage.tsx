import React from 'react';
import { Hammer, Clock, ArrowLeft } from 'lucide-react';

interface PlaceholderPageProps {
  title: string;
  description: string;
  phase?: string;
  onBackToDashboard?: () => void;
}

export const PlaceholderPage: React.FC<PlaceholderPageProps> = ({
  title,
  description,
  phase = 'Phase 2: Core Domain Engine',
  onBackToDashboard,
}) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
      <div className="mx-auto h-12 w-12 rounded-full bg-procura-50 text-procura-800 flex items-center justify-center mb-4 border border-procura-200">
        <Hammer className="h-6 w-6" />
      </div>

      <h3 className="text-lg font-bold text-slate-900">{title}</h3>
      <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">{description}</p>

      <div className="mt-4 inline-flex items-center space-x-1.5 text-xs font-semibold text-procura-800 bg-procura-50 px-3 py-1 rounded-full border border-procura-200">
        <Clock className="h-3.5 w-3.5" />
        <span>Scheduled for {phase}</span>
      </div>

      {onBackToDashboard && (
        <div className="mt-8">
          <button
            onClick={onBackToDashboard}
            className="inline-flex items-center space-x-1.5 text-xs font-medium text-slate-600 hover:text-procura-900 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Dashboard</span>
          </button>
        </div>
      )}
    </div>
  );
};
