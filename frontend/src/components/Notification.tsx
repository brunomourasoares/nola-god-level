import React, { createContext, useContext, useCallback, useState, useMemo } from 'react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration?: number; // ms
}

interface NotificationContextValue {
  show: (toast: Omit<Toast, 'id'>) => void;
  remove: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

export const useNotification = (): NotificationContextValue => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotification must be used within NotificationProvider');
  return ctx;
};

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const remove = useCallback((id: string) => {
    setToasts((prev: Toast[]) => prev.filter((t) => t.id !== id));
  }, []);

  const show = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).slice(2);
    const duration = toast.duration ?? 3500;
    const t: Toast = { id, ...toast, duration };
    setToasts((prev: Toast[]) => [...prev, t]);
    if (duration > 0) {
      window.setTimeout(() => remove(id), duration);
    }
  }, [remove]);

  const value = useMemo<NotificationContextValue>(() => ({ show, remove }), [show, remove]);

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <div className="fixed z-[9999] right-4 top-4 flex flex-col gap-2 w-[calc(100%-2rem)] sm:w-96">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onClose={() => remove(t.id)} />
        ))}
      </div>
    </NotificationContext.Provider>
  );
};

const icons: Record<ToastType, React.ReactNode> = {
  success: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>
  ),
  error: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
  ),
  info: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01"/></svg>
  ),
  warning: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01M4.93 19h14.14a2 2 0 001.74-3l-7.07-12a2 2 0 00-3.42 0l-7.07 12a2 2 0 001.74 3z"/></svg>
  ),
};

const palette: Record<ToastType, { bg: string; border: string; text: string; ring: string }>
  = {
    success: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-800', ring: 'ring-green-500/20' },
    error: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-800', ring: 'ring-red-500/20' },
    info: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-800', ring: 'ring-blue-500/20' },
    warning: { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-800', ring: 'ring-yellow-500/20' },
  };

const ToastItem: React.FC<{ toast: Toast; onClose: () => void }> = ({ toast, onClose }) => {
  const p = palette[toast.type];
  return (
    <div className={`${p.bg} ${p.border} ${p.text} border rounded-lg shadow ring-1 ${p.ring} p-3 animate-slide-in`}
         role="status" aria-live="polite">
      <div className="flex items-start gap-3">
        <div className="mt-0.5">{icons[toast.type]}</div>
        <div className="flex-1 min-w-0">
          {toast.title && <div className="font-semibold text-sm">{toast.title}</div>}
          <div className="text-xs sm:text-sm break-words">{toast.message}</div>
        </div>
        <button onClick={onClose} className="text-current/60 hover:text-current" title="Close" type="button">×</button>
      </div>
    </div>
  );
};

// Pequena animação utilitária via Tailwind classes definidas globalmente (index.css)
// .animate-slide-in { @apply transition transform duration-200 ease-out translate-y-0 opacity-100; }
