import React, { useState } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { testFirestoreConnection } from '../firebase/config';
import { WifiOff, RefreshCw } from 'lucide-react';

export const OfflineBanner: React.FC = () => {
  const { isLiveConnected, setIsLiveConnected } = useExpenses();
  const [isChecking, setIsChecking] = useState(false);

  if (isLiveConnected) return null;

  const handleRetry = async () => {
    setIsChecking(true);
    const ok = await testFirestoreConnection();
    if (ok) {
      setIsLiveConnected(true);
    }
    setIsChecking(false);
  };

  return (
    <div className="bg-amber-500/10 border-b border-amber-500/20 text-amber-200 px-4 py-2 text-xs flex items-center justify-between gap-3 animate-in slide-in-from-top-1 duration-150">
      <div className="flex items-center gap-2 max-w-4xl mx-auto w-full justify-between">
        <div className="flex items-center gap-2">
          <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="font-medium">
            Offline Mode — Changes are saved locally and will automatically synchronize when connection returns.
          </span>
        </div>
        <button
          onClick={handleRetry}
          disabled={isChecking}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-[11px] font-semibold border border-amber-500/30 shrink-0 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3 h-3 ${isChecking ? 'animate-spin' : ''}`} />
          <span>{isChecking ? 'Checking...' : 'Check Connection'}</span>
        </button>
      </div>
    </div>
  );
};
