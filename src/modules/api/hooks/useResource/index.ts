import { useEffect, useEffectEvent, useState } from 'react';
import { RefusalCode, ResourceStatus } from 'modules/api/constants';
import getProblem from 'modules/api/utils/getProblem';
import type { Outcome, Resource, UseResourceParams } from './types';

/**
 * Loads one resource for a page, and loads it again on request.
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
        setOutcome({ key, data });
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
      }));
    };
    loadLatest(controller.signal).then(handleData, handleFailure);
    return () => controller.abort();
  }, [key, reloadCount]);

  const reload = () => {
    setOutcome(
      (previous) =>
        previous?.data && { key: previous.key, data: previous.data },
    );
    setReloadCount((count) => count + 1);
  };

  if (outcome?.key === key) {
    const { data, problem } = outcome;
    if (problem?.code === RefusalCode.NotFound) {
      return { status: ResourceStatus.NotFound };
    }
    if (data) {
      return {
        status: ResourceStatus.Ready,
        data,
        reloadProblem: problem,
        reload,
      };
    }
    if (problem) {
      return { status: ResourceStatus.Failed, problem, reload };
    }
  }
  return { status: ResourceStatus.Loading };
}
