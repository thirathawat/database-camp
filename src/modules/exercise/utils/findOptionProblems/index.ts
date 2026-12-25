import { CONTROL_KEY } from 'modules/exercise/keys';
import {
  NOTHING_CHOSEN,
  OPTION_REPEATED,
  OPTION_UNKNOWN,
} from 'modules/exercise/locales';
import type { FoundProblems } from 'modules/exercise/types';
import type { FindOptionProblemsParams } from './types';

export default function findOptionProblems({
  exercise,
  optionIds,
}: FindOptionProblemsParams): FoundProblems {
  const control = CONTROL_KEY.option(0);
  const offered = new Set(exercise.options.map((option) => option.id));
  const unfit = [];
  if (optionIds.some((id) => !offered.has(id))) {
    unfit.push({ control, message: OPTION_UNKNOWN });
  }
  if (new Set(optionIds).size < optionIds.length) {
    unfit.push({ control, message: OPTION_REPEATED });
  }
  const empty =
    optionIds.length === 0 ? [{ control, message: NOTHING_CHOSEN }] : [];
  return { unfit, empty };
}
