import React from 'react';
import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ToastHost: React.FC = () => {
  const { toasts, dismissToast } = useStore();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[90] flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-lg shadow-xl text-[13px] font-medium animate-fade-in ${
            t.tone === 'error'
              ? 'bg-[#3B120C] text-white border border-red-400/30'
              : t.tone === 'success'
                ? 'bg-[#150B04] text-[#E8B48A] border border-[#E8B48A]/30'
                : 'bg-[#1A1A1A] text-white'
          }`}
        >
          <span>{t.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            aria-label="Dismiss notification"
            className="opacity-70 hover:opacity-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
