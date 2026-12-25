import type { Flaw } from 'modules/api/constants';
import { CONTROL_KEY } from 'modules/exercise/keys';
import { FLAW_REPEATED, FLAWS_EMPTY } from 'modules/exercise/locales';
import type { FoundProblems } from 'modules/exercise/types';

export default function findFlawProblems(flaws?: Flaw[]): FoundProblems {
  const control = CONTROL_KEY.flaw(0);
  if (!flaws) {
    return { unfit: [], empty: [{ control, message: FLAWS_EMPTY }] };
  }
  const isRepeated = new Set(flaws).size < flaws.length;
  return {
    unfit: isRepeated ? [{ control, message: FLAW_REPEATED }] : [],
    empty: [],
  };
}
