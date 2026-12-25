import { useEffect, useEffectEvent, useState } from 'react';
import useExclusiveRequest from 'modules/course/hooks/useExclusiveRequest';
import type { UseReloadAfterEarlierRequestParams } from './types';

/**
 * Loads a page again once the request an earlier page sent is over, since the
 * page may have loaded from before that request took effect.
 *
 * @example
 * ```ts
 * useReloadAfterEarlierRequest({ pageKey, onReload })
 * ```
 */
export default function useReloadAfterEarlierRequest({
  pageKey = '',
  onReload,
}: UseReloadAfterEarlierRequestParams): void {
  const { pendingRequest } = useExclusiveRequest();
  const [opened, setOpened] = useState({
    pageKey,
    earlierRequest: pendingRequest,
  });
  // NOTE: Read only as a page opens, so its own requests are never earlier ones.
  if (opened.pageKey !== pageKey) {
    setOpened({ pageKey, earlierRequest: pendingRequest });
  }
  const isDue =
    opened.earlierRequest !== undefined &&
    opened.earlierRequest !== pendingRequest &&
    onReload !== undefined;
  const reload = useEffectEvent(() => onReload?.());

  useEffect(() => {
    if (isDue) {
      reload();
    }
  }, [isDue]);
}
