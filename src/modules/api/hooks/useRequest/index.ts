import { useRef, useState } from 'react';
import type { Problem } from 'modules/api/types';
import getProblem from 'modules/api/utils/getProblem';
import type { UseRequestReturn } from './types';

/**
 * Follows the request of a form or button from sending it to the reply.
 *
 * @example
 * ```ts
 * const { isSending, problem, send } = useRequest()
 * await send(() => signIn({ email, password }))
 * ```
 */
export default function useRequest(): UseRequestReturn {
  const [isSending, setSending] = useState(false);
  const [problem, setProblem] = useState<Problem>();
  const pendingRef = useRef<Promise<Problem | undefined>>(undefined);

  const run = async (request: () => Promise<unknown>) => {
    setSending(true);
    setProblem(undefined);
    try {
      await request();
      return undefined;
    } catch (error) {
      const failure = getProblem(error);
      setProblem(failure);
      return failure;
    } finally {
      setSending(false);
    }
  };

  const send = (request: () => Promise<unknown>) => {
    pendingRef.current ??= run(request).finally(() => {
      pendingRef.current = undefined;
    });
    return pendingRef.current;
  };

  return { isSending, problem, send };
}
