import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { ToastMessage } from '../../types/task';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const isError = toast.type === 'error';
        const isSuccess = toast.type === 'success';

        return (
          <div
            key={toast.id}
            role={isError ? 'alert' : 'status'}
            className="tf-animate-in pointer-events-auto flex items-start gap-3 rounded-[20px] border border-white/80 bg-white/95 p-3.5 shadow-[0_16px_40px_-10px_rgba(24,18,43,0.18)] backdrop-blur-xl"
          >
            <div
              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                isError
                  ? 'bg-rose-50 text-rose-600'
                  : isSuccess
                    ? 'bg-tf-peach-light text-tf-coral'
                    : 'bg-tf-lavender-light text-tf-lavender-deep'
              }`}
            >
              {isError ? (
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
              ) : isSuccess ? (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Info className="h-4 w-4" aria-hidden="true" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-black">{toast.title}</p>
              {toast.description ? (
                <p className="mt-0.5 text-xs leading-relaxed break-words text-neutral-600">
                  {toast.description}
                </p>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-black focus-visible:ring-2 focus-visible:ring-tf-coral focus-visible:outline-hidden"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
