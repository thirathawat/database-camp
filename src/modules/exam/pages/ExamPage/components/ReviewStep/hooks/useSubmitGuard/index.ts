import { useState } from 'react';
import focusInView from 'common/utils/focusInView';
import { ELEMENT_ID } from 'modules/exam/pages/ExamPage/keys';
import type { UseSubmitGuardParams, UseSubmitGuardReturn } from './types';

/**
 * Guards sending an exam: an answer that the server would refuse is never sent,
 * and the learner is asked first where that is needed.
 *
 * @example
 * ```ts
 * const guard = useSubmitGuard({ needsConfirmation, onSubmit })
 * ```
 */
export default function useSubmitGuard({
  refusedNumber,
  needsConfirmation,
  onSubmit,
}: UseSubmitGuardParams): UseSubmitGuardReturn {
  const [isConfirming, setConfirming] = useState(false);
  const [isBlocked, setBlocked] = useState(false);

  const stopAtRefused = () => {
    if (refusedNumber === undefined) {
      return false;
    }
    setBlocked(true);
    focusInView(document.getElementById(ELEMENT_ID.reviewItem(refusedNumber)));
    return true;
  };

  const submit = () => {
    if (stopAtRefused()) {
      return;
    }
    if (needsConfirmation) {
      setConfirming(true);
      return;
    }
    onSubmit();
  };
  const sendAgain = () => {
    if (!stopAtRefused()) {
      onSubmit();
    }
  };
  const confirm = () => {
    setConfirming(false);
    onSubmit();
  };
  const cancel = () => setConfirming(false);

  return {
    isBlocked,
    isConfirming,
    submit,
    sendAgain,
    confirm,
    cancel,
  };
}
