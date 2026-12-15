import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useTuntas } from '../context/TuntasContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useTuntas();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 right-4 z-[70] flex flex-col gap-2.5 md:bottom-6 md:right-6 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'error'
            ? AlertCircle
            : toast.type === 'info'
            ? Info
            : CheckCircle2;

        const tone =
          toast.type === 'error'
            ? 'border-red-200 bg-red-50 text-red-900'
            : toast.type === 'info'
            ? 'border-[#B8D6FE] bg-[#EEF3FF] text-[#1E29D8]'
            : 'border-emerald-200 bg-emerald-50 text-emerald-900';

        const iconTone =
          toast.type === 'error'
            ? 'text-red-600'
            : toast.type === 'info'
            ? 'text-[#1E29D8]'
            : 'text-emerald-600';

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-lg border px-4 py-3 shadow-md transition-all duration-150 ${tone}`}
          >
            <Icon className={`h-4 w-4 shrink-0 mt-0.5 ${iconTone}`} />
            <p className="text-sm font-medium flex-1 leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Tutup notifikasi"
              className="rounded p-1 opacity-70 hover:opacity-100 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
