import { useState } from 'react';
import { RefusalCode } from 'modules/api/constants';
import openHint from 'modules/api/services/openHint';
import refreshPoints from 'modules/api/services/refreshPoints';
import type { Hint } from 'modules/api/types';
import getProblem from 'modules/api/utils/getProblem';
import { RequestKind } from 'modules/course/constants';
import type {
  HintFailure,
  UseHintOpeningParams,
  UseHintOpeningReturn,
} from './types';

/**
 * Opens hints and keeps their texts, since the loaded lesson does not have them.
 *
 * @example
 * ```ts
 * const { openedTexts, open } = useHintOpening({ activityId, requests, onRefusal })
 * await open(hint)
 * ```
 */
export default function useHintOpening({
  activityId,
  requests,
  onRefusal,
}: UseHintOpeningParams): UseHintOpeningReturn {
  const [openedTexts, setOpenedTexts] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState<HintFailure>();

  const reveal = async ({ id, cost }: Pick<Hint, 'id' | 'cost'>) => {
    setFailure(undefined);
    try {
      const { text } = await openHint({ activityId, hintId: id, cost });
      setOpenedTexts((texts) => ({ ...texts, [id]: text }));
    } catch (error) {
      // NOTE: Another tab may have spent points. Without them the refusal has
      // nothing to stand beside, so a failure to load them is reported instead.
      if (getProblem(error).code === RefusalCode.HintUnaffordable) {
        await refreshPoints();
      }
      throw error;
    }
  };

  const open = async (hint: Pick<Hint, 'id' | 'cost'>) => {
    const problem = await requests.sendAs(RequestKind.Hint, () => reveal(hint));
    if (problem) {
      setFailure({ hintId: hint.id, cost: hint.cost, code: problem.code });
      onRefusal(problem.code);
    }
  };

  return { openedTexts, failure, open };
}
