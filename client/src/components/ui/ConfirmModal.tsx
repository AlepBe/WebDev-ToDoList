import { AlertTriangle } from 'lucide-react';
import { Button } from './Button';
import { Modal } from './Modal';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  isProcessing?: boolean;
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Delete',
  isProcessing = false,
}: ConfirmModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      maxWidthClass="max-w-md"
    >
      <div className="flex items-start gap-3.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-600/15 ring-inset">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="text-sm leading-relaxed text-pretty text-slate-600">
          {message}
        </p>
      </div>

      <div className="mt-6 flex flex-col-reverse justify-end gap-2.5 border-t border-slate-100 pt-4 sm:flex-row">
        <Button variant="secondary" onClick={onClose} disabled={isProcessing}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} isLoading={isProcessing}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
