import { AlertCircle, CheckCircle2, Info, Sparkles, X } from 'lucide-react';
import { useToast, type ToastTone } from '../context/ToastContext';

const ICONS: Record<ToastTone, typeof Sparkles> = {
  gold: Sparkles,
  success: CheckCircle2,
  info: Info,
  error: AlertCircle,
};

export function ToastViewport() {
  const { toasts, dismissToast } = useToast();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 right-4 z-[60] flex w-[min(92vw,380px)] flex-col gap-2.5 md:bottom-6 md:right-6"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon = ICONS[toast.tone];
        const accentColor =
          toast.tone === 'error'
            ? 'var(--danger)'
            : toast.tone === 'success'
              ? 'var(--success)'
              : 'var(--accent)';

        return (
          <div
            key={toast.id}
            className="flex items-start gap-3 rounded-xl border px-4 py-3.5 backdrop-blur-md cv-fade-in"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: toast.tone === 'gold' ? 'var(--accent-border)' : 'var(--border)',
              boxShadow: 'var(--shadow-dropdown)',
            }}
          >
            <Icon size={18} className="mt-0.5 shrink-0" style={{ color: accentColor }} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>
                {toast.title}
              </p>
              {toast.description && (
                <p className="mt-0.5 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-full p-1 transition-colors cursor-pointer"
              style={{ color: 'var(--text-muted)' }}
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
