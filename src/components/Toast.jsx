import { useState, useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { getLocale } from '../lib/locale';

// ── Global toast queue ──
let toastListeners = [];
let toastId = 0;

export const toast = {
  success: (msg, opts) => emit('success', msg, opts),
  error:   (msg, opts) => emit('error',   msg, opts),
  warning: (msg, opts) => emit('warning', msg, opts),
  info:    (msg, opts) => emit('info',    msg, opts),
};

function emit(type, message, opts = {}) {
  const id = ++toastId;
  toastListeners.forEach(fn => fn({ id, type, message, duration: opts.duration ?? 4000 }));
}

// Renkler: sea-page.css → .sp-state
const KINDS = {
  success: [CheckCircle2, '#4ade80'],
  error:   [XCircle, '#ff8a73'],
  warning: [AlertTriangle, '#ffd9b8'],
  info:    [Info, '#ffd9b8'],
};
const CLOSE = { tr: 'Bildirimi kapat', en: 'Close message', de: 'Meldung schließen' };

// Görünüm: index.css → .toasts
export function ToastContainer() {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const remove = useCallback((id) => {
    clearTimeout(timers.current[id]);
    delete timers.current[id];
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  useEffect(() => {
    const handler = (t) => {
      setToasts(prev => [...prev, t]);
      timers.current[t.id] = setTimeout(() => remove(t.id), t.duration);
    };
    toastListeners.push(handler);
    return () => {
      toastListeners = toastListeners.filter(fn => fn !== handler);
    };
  }, [remove]);

  return createPortal(
    <div className="toasts">
      <AnimatePresence>
        {toasts.map(({ id, type, message }) => {
          const [Icon, color] = KINDS[type];
          return (
            <motion.div key={id} role={type === 'error' ? 'alert' : 'status'} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <Icon size={22} color={color} aria-hidden />
              <p>{message}</p>
              <button type="button" onClick={() => remove(id)} aria-label={CLOSE[getLocale()]}><X size={20} aria-hidden /></button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>,
    document.body
  );
}
