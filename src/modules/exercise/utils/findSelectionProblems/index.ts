import { CONTROL_KEY } from 'modules/exercise/keys';
import {
  PART_EMPTY,
  PART_REPEATED,
  PART_UNKNOWN,
  TEXT_NOT_OFFERED,
} from 'modules/exercise/locales';
import type { AnswerProblem, FoundProblems } from 'modules/exercise/types';
import type { FindSelectionProblemsParams } from './types';

/** Checks answers that give each part one text of a list. */
export default function findSelectionProblems({
  parts,
  offered,
  chosen,
}: FindSelectionProblemsParams): FoundProblems {
  const unfit: AnswerProblem[] = [];
  const empty: AnswerProblem[] = [];
  const texts = new Map<string, string>();
  for (const { key, text } of chosen) {
    const part = parts.find((candidate) => candidate.key === key);
    if (!part) {
      unfit.push({ control: CONTROL_KEY.whole, message: PART_UNKNOWN });
      continue;
    }
    const { control, name } = part;
    if (texts.has(key)) {
      unfit.push({ control, message: PART_REPEATED(name) });
    }
    if (text && !offered.includes(text)) {
      unfit.push({ control, message: TEXT_NOT_OFFERED(name) });
    }
    texts.set(key, text);
  }
  for (const { key, control, name } of parts) {
    if (!texts.get(key)) {
      empty.push({ control, message: PART_EMPTY(name) });
    }
  }
  return { unfit, empty };
}
