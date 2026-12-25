export interface ConfirmHintDialogProps {
  /** The hint's place among the hints, counted from 1. */
  number: number;
  cost: number;
  /** The points the learner has now. */
  points: number;
  onConfirm: () => void;
  onClose: () => void;
}
