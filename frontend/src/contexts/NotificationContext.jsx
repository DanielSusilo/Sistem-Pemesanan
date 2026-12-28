import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { CheckCircle2, X } from 'lucide-react';

const NotificationContext = createContext(null);

export function Toast({ text, type = 'success', onClose }) {
  return (
    <div className={`app-toast ${type}`}>
      {type === 'success' ? (
        <CheckCircle2 size={17} />
      ) : (
        <X size={17} />
      )}
      <span>{text}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', marginLeft: '4px' }}
          aria-label="Tutup notifikasi"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}

export function NotificationProvider({ children }) {
  const [toast, setToast] = useState(null);

  const show = useCallback((text, type = 'success') => {
    setToast({ text, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <NotificationContext.Provider value={{ toast, show }}>
      {children}
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotification must be used within NotificationProvider');
  }
  return ctx;
}
