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
            className={`pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-xl border bg-white p-3.5 pl-4 shadow-lg ring-1 ring-slate-950/5 ${
              isError
                ? 'border-rose-200'
                : isSuccess
                  ? 'border-emerald-200'
                  : 'border-slate-200'
            }`}
          >
            <span
              aria-hidden="true"
              className={`absolute inset-y-0 left-0 w-1 ${
                isError
                  ? 'bg-rose-500'
                  : isSuccess
                    ? 'bg-emerald-500'
                    : 'bg-indigo-500'
              }`}
            />

            <div className="mt-0.5 shrink-0">
              {isError ? (
                <AlertCircle
                  className="h-4 w-4 text-rose-600"
                  aria-hidden="true"
                />
              ) : isSuccess ? (
                <CheckCircle2
                  className="h-4 w-4 text-emerald-600"
                  aria-hidden="true"
                />
              ) : (
                <Info className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900">
                {toast.title}
              </p>
              {toast.description ? (
                <p className="mt-0.5 text-xs leading-relaxed break-words text-slate-600">
                  {toast.description}
                </p>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="cursor-pointer rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-hidden"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
