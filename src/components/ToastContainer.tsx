import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-[60] flex w-full max-w-xs flex-col gap-2 pointer-events-none no-print"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const toneBorder =
          toast.tone === 'error'
            ? 'border-[#A63A3A]'
            : toast.tone === 'info'
              ? 'border-[#A0714F]'
              : 'border-[#1C1917]';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 border ${toneBorder} bg-[#FFFFFF] px-4 py-3 text-sm text-[#1C1917] shadow-sm animate-modal-rise`}
          >
            <span className="leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-[#78716C] hover:text-[#1C1917] shrink-0"
              aria-label="ปิดการแจ้งเตือน"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
