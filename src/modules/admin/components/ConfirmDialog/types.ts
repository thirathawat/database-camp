export interface ConfirmDialogProps {
  /** The question. */
  title: string;
  /** What follows from confirming. */
  children: string;
  confirmLabel: string;
  closeLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}
