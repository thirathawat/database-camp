import Button from 'common/components/Button';
import Dialog from 'common/components/Dialog';
import type { ConfirmDialogProps } from './types';

/** Asks before something is lost or changes for learners. */
export default function ConfirmDialog({
  title,
  children,
  confirmLabel,
  closeLabel,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  return (
    <Dialog
      title={title}
      closeLabel={closeLabel}
      actions={<Button onClick={onConfirm}>{confirmLabel}</Button>}
      onClose={onClose}
    >
      <p>{children}</p>
    </Dialog>
  );
}
