import { useState } from 'react';
import useRevealedButton from 'modules/admin/hooks/useRevealedButton';
import useRequest from 'modules/api/hooks/useRequest';
import type { UseRevisionRequestReturn } from './types';

/**
 * Follows a request about one revision of a document. Its problem is dropped
 * once the page has another revision.
 *
 * @example
 * ```ts
 * const { problem, send } = useRevisionRequest(editor.saved.revision)
 * await send(editor.remove)
 * ```
 */
export default function useRevisionRequest(
  revision: number,
): UseRevisionRequestReturn {
  const { isSending, problem, send } = useRequest();
  const buttonRef = useRevealedButton(problem);
  const [failed, setFailed] = useState({ problem, revision });
  // NOTE: A save can land before the refusal does, so the revision is the one
  // at which the problem comes up.
  if (failed.problem !== problem) {
    setFailed({ problem, revision });
  }

  return {
    isSending,
    problem: failed.revision === revision ? problem : undefined,
    send,
    buttonRef,
  };
}
