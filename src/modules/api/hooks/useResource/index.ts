import { useEffect, useEffectEvent, useState } from 'react';
import { RefusalCode, ResourceStatus } from 'modules/api/constants';
import getProblem from 'modules/api/utils/getProblem';
import type { Outcome, Resource, UseResourceParams } from './types';

/**
 * Loads one resource for a page, and loads it again on request. What the last
 * load ended with stays until the next one is over, with `isReloading` beside it.
 *
 * @example
 * ```ts
 * const lesson = useResource({
 *   key: lessonId,
 *   load: (signal) => fetchLesson({ lessonId, signal }),
 * })
 * ```
 */
export default function useResource<Data extends object>({
  load,
  key = '',
}: UseResourceParams<Data>): Resource<Data> {
  const [outcome, setOutcome] = useState<Outcome<Data>>();
  const [reloadCount, setReloadCount] = useState(0);
  const loadLatest = useEffectEvent(load);

  // NOTE: A key that comes back loads afresh, without what it showed before.
  useEffect(() => () => setOutcome(undefined), [key]);

  useEffect(() => {
    const controller = new AbortController();
    const handleData = (data: Data) => {
      if (!controller.signal.aborted) {
        setOutcome({ key, data, reloadCount });
      }
    };
    const handleFailure = (error: unknown) => {
      if (controller.signal.aborted) {
        return;
      }
      setOutcome((previous) => ({
        key,
        data: previous?.data,
        problem: getProblem(error),
        reloadCount,
      }));
    };
    loadLatest(controller.signal).then(handleData, handleFailure);
    return () => controller.abort();
  }, [key, reloadCount]);

  const reload = () => setReloadCount((count) => count + 1);

  if (outcome?.key === key) {
    const { data, problem } = outcome;
    const isReloading = outcome.reloadCount !== reloadCount;
    if (problem?.code === RefusalCode.NotFound) {
      return { status: ResourceStatus.NotFound };
    }
    if (data) {
      return {
        status: ResourceStatus.Ready,
        data,
        reloadProblem: problem,
        reload,
        isReloading,
      };
    }
    if (problem) {
      return { status: ResourceStatus.Failed, problem, reload, isReloading };
    }
  }
  return { status: ResourceStatus.Loading };
}
