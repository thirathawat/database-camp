import Button from 'common/components/Button';
import Dialog from 'common/components/Dialog';
import { ExamKind } from 'modules/api/constants';
import { PLACEMENT_FINAL } from 'modules/exam/pages/ExamPage/locales';
import * as locales from './locales';
import type { SubmitConfirmationProps } from './types';

export default function SubmitConfirmation({
  kind,
  incompleteCount,
  onConfirm,
  onClose,
}: SubmitConfirmationProps) {
  return (
    <Dialog title={locales.TITLE} onClose={onClose}>
      {kind === ExamKind.Placement && <p>{PLACEMENT_FINAL}</p>}
      {incompleteCount > 0 && <p>{locales.incomplete(incompleteCount)}</p>}
      <Button onClick={onConfirm}>{locales.CONFIRM}</Button>
    </Dialog>
  );
}
