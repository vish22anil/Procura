import React from 'react';
import { useHealthCheck } from '../hooks/useHealthCheck';
import { RefreshCw, Wifi, WifiOff, Server } from 'lucide-react';

interface ConnectionStatusProps {
  compact?: boolean;
}

export const ConnectionStatus: React.FC<ConnectionStatusProps> = ({ compact = false }) => {
  const { state, health, error, refetch } = useHealthCheck();
  const [isRefetching, setIsRefetching] = React.useState(false);

  const handleRefresh = async () => {
    setIsRefetching(true);
    await refetch();
    setTimeout(() => setIsRefetching(false), 500);
  };

  if (compact) {
    return (
      <div className="flex items-center space-x-2 text-xs font-medium">
        {state === 'connected' ? (
          <span className="flex items-center text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-200">
            <span className="h-2 w-2 rounded-full bg-emerald-500 mr-1.5 animate-pulse" />
            API Connected
          </span>
        ) : state === 'checking' ? (
          <span className="flex items-center text-slate-500 bg-slate-100 px-2 py-1 rounded-md border border-slate-200">
            <RefreshCw className="h-3 w-3 mr-1 animate-spin text-slate-400" />
            Checking API...
          </span>
        ) : (
          <button
            onClick={handleRefresh}
            title={error || 'Backend service is offline'}
            className="flex items-center text-amber-700 bg-amber-50 hover:bg-amber-100 px-2 py-1 rounded-md border border-amber-200 transition-colors"
          >
            <span className="h-2 w-2 rounded-full bg-amber-500 mr-1.5" />
            API Offline
            <RefreshCw
              className={`h-3 w-3 ml-1.5 text-amber-600 ${isRefetching ? 'animate-spin' : ''}`}
            />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Server className="h-4 w-4 text-slate-500" />
          <span className="text-xs font-semibold text-slate-700">FastAPI Backend</span>
        </div>
        <button
          onClick={handleRefresh}
          className="text-slate-400 hover:text-slate-600 transition-colors p-1"
          title="Refresh connection status"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRefetching ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="mt-2 flex items-center justify-between text-xs">
        {state === 'connected' ? (
          <>
            <div className="flex items-center text-emerald-700 font-medium">
              <Wifi className="h-3.5 w-3.5 mr-1.5 text-emerald-500" />
              API Connected
            </div>
            <span className="text-slate-500 font-mono text-[11px]">
              v{health?.version || '0.1.0'} ({health?.environment || 'dev'})
            </span>
          </>
        ) : state === 'checking' ? (
          <div className="flex items-center text-slate-500">
            <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin text-slate-400" />
            Connecting...
          </div>
        ) : (
          <div className="flex items-center text-amber-700 font-medium">
            <WifiOff className="h-3.5 w-3.5 mr-1.5 text-amber-500" />
            API Offline (Port 8000)
          </div>
        )}
      </div>
    </div>
  );
};
