import { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiCheckCircle, FiAlertTriangle, FiXCircle, FiX } from 'react-icons/fi';
import { cn } from '../../utils/cn';

const ToastContext = createContext(() => {});

const VARIANTS = {
  success: { icon: FiCheckCircle, ring: 'text-green-500', bar: 'bg-green-500' },
  error: { icon: FiXCircle, ring: 'text-red-500', bar: 'bg-red-500' },
  warning: { icon: FiAlertTriangle, ring: 'text-amber-500', bar: 'bg-amber-500' },
};

/**
 * ToastProvider exposes `notify(message, type)` via context and renders an
 * animated, auto-dismissing stack in the bottom-right corner.
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (message, type = 'success') => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => dismiss(id), 3800);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div
        className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-3"
        aria-live="polite"
        aria-atomic="true"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const variant = VARIANTS[toast.type] || VARIANTS.success;
            const Icon = variant.icon;
            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 24, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                className="pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-xl border border-hairline bg-surface p-4 pr-10 shadow-elevated"
                role="status"
              >
                <span className={cn('absolute inset-y-0 left-0 w-1', variant.bar)} />
                <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', variant.ring)} />
                <p className="text-sm font-medium text-ink">{toast.message}</p>
                <button
                  onClick={() => dismiss(toast.id)}
                  className="absolute right-2 top-2 rounded-md p-1.5 text-ink-muted transition hover:bg-slate-100 hover:text-ink"
                  aria-label="Dismiss notification"
                >
                  <FiX className="h-4 w-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
