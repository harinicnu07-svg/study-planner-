import { useEffect } from 'react';
import { AlertCircleIcon, CheckCircleIcon, CloseIcon } from './Icons';

export default function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => {
      onDismiss();
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  return (
    <div className="toast-region" role="status" aria-live="polite" aria-atomic="true">
      {toast ? (
        <div className={`toast toast--${toast.type || 'success'}`}>
          {toast.type === 'error' ? (
            <AlertCircleIcon size={18} />
          ) : (
            <CheckCircleIcon size={18} />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            className="toast-close"
            onClick={onDismiss}
            aria-label="Dismiss notification"
          >
            <CloseIcon size={16} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
