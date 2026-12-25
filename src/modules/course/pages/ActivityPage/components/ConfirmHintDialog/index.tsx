import Button from 'common/components/Button';
import Dialog from 'common/components/Dialog';
import * as locales from 'modules/course/pages/ActivityPage/locales';
import type { ConfirmHintDialogProps } from './types';

/** Asks before points are spent. */
export default function ConfirmHintDialog({
  number,
  cost,
  points,
  onConfirm,
  onClose,
}: ConfirmHintDialogProps) {
  return (
    <Dialog title={locales.openHintName(number)} onClose={onClose}>
      <p>{locales.confirmHint({ cost, remaining: points - cost })}</p>
      <Button onClick={onConfirm}>{locales.spendOnHint(cost)}</Button>
    </Dialog>
  );
}
