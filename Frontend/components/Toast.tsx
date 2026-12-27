import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  warning: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-4), { id, type, message }]);
      window.setTimeout(() => removeToast(id), 3500);
    },
    [removeToast]
  );

  const value: ToastContextValue = {
    showToast,
    success: (m) => showToast(m, 'success'),
    error: (m) => showToast(m, 'error'),
    warning: (m) => showToast(m, 'warning'),
    info: (m) => showToast(m, 'info')
  };

  const getStyle = (type: ToastType) => {
    switch (type) {
      case 'success':
        return {
          border: 'border-emerald-200',
          bg: 'bg-white',
          icon: <CheckCircle2 size={18} className="text-emerald-500 shrink-0" />
        };
      case 'error':
        return {
          border: 'border-red-200',
          bg: 'bg-white',
          icon: <AlertCircle size={18} className="text-[#ff5c62] shrink-0" />
        };
      case 'warning':
        return {
          border: 'border-amber-200',
          bg: 'bg-white',
          icon: <AlertTriangle size={18} className="text-amber-500 shrink-0" />
        };
      default:
        return {
          border: 'border-slate-200',
          bg: 'bg-white',
          icon: <Info size={18} className="text-blue-500 shrink-0" />
        };
    }
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="fixed bottom-6 left-6 z-[100] flex flex-col gap-3 max-w-sm w-[calc(100vw-3rem)] pointer-events-none"
        aria-live="polite"
      >
        {toasts.map((t) => {
          const style = getStyle(t.type);
          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-start gap-3 px-4 py-3.5 rounded-2xl border ${style.border} ${style.bg} shadow-xl shadow-slate-900/10 text-sm font-semibold text-slate-800`}
            >
              {style.icon}
              <span className="flex-grow leading-snug">{t.message}</span>
              <button
                type="button"
                onClick={() => removeToast(t.id)}
                className="text-slate-400 hover:text-slate-700 transition-colors shrink-0"
                aria-label="Đóng thông báo"
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextValue => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
};
