'use client';
import React, { useEffect } from 'react';
import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useUIStore } from '@/stores/useUIStore';
import { Toast } from '@/types';

const icons = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const colors = {
  success: { border: 'rgba(16,185,129,0.3)', icon: '#10b981', bg: 'rgba(16,185,129,0.06)', bar: '#10b981' },
  error:   { border: 'rgba(244,63,94,0.3)',  icon: '#f43f5e', bg: 'rgba(244,63,94,0.06)',  bar: '#f43f5e' },
  warning: { border: 'rgba(245,158,11,0.3)', icon: '#f59e0b', bg: 'rgba(245,158,11,0.06)', bar: '#f59e0b' },
  info:    { border: 'rgba(99,102,241,0.3)', icon: '#818cf8', bg: 'rgba(99,102,241,0.06)', bar: '#818cf8' },
};

function ToastItem({ toast }: { toast: Toast }) {
  const removeToast = useUIStore(s => s.removeToast);
  const Icon = icons[toast.type];
  const color = colors[toast.type];

  return (
    <div
      className="animate-slide-right flex items-start gap-3 rounded-2xl p-4 min-w-[300px] max-w-[420px] shadow-xl relative overflow-hidden"
      style={{ background: 'rgba(8,12,24,0.95)', border: `1px solid ${color.border}`, backdropFilter: 'blur(20px)' }}
      role="alert"
    >
      {/* Progress bar */}
      <div
        className="absolute bottom-0 left-0 h-0.5 rounded-full"
        style={{
          background: color.bar,
          animation: `progressBar ${(toast.duration || 4000)}ms linear forwards`,
        }}
      />

      <div className="flex-shrink-0 mt-0.5" style={{ color: color.icon }}>
        <Icon className="h-5 w-5" />
      </div>

      <div className="flex-1 min-w-0">
        {toast.title && (
          <p className="text-sm font-semibold text-slate-100 mb-0.5">{toast.title}</p>
        )}
        <p className="text-sm text-slate-400">{toast.message}</p>
      </div>

      <button
        onClick={() => removeToast(toast.id)}
        className="flex-shrink-0 text-slate-600 hover:text-slate-300 transition-colors mt-0.5"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export default function ToastContainer() {
  const toasts = useUIStore(s => s.toasts);

  return (
    <div
      className="fixed bottom-6 right-6 z-[500] flex flex-col gap-3 pointer-events-none"
      aria-live="polite"
      aria-label="Notifications"
    >
      {toasts.map(t => (
        <div key={t.id} className="pointer-events-auto">
          <ToastItem toast={t} />
        </div>
      ))}
    </div>
  );
}

// Helper hook for easy toast usage
export function useToast() {
  const addToast = useUIStore(s => s.addToast);
  return {
    success: (message: string, title?: string) => addToast({ type: 'success', message, title }),
    error:   (message: string, title?: string) => addToast({ type: 'error', message, title }),
    warning: (message: string, title?: string) => addToast({ type: 'warning', message, title }),
    info:    (message: string, title?: string) => addToast({ type: 'info', message, title }),
  };
}
