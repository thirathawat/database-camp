import type { Dependencies } from 'modules/exercise/types';
import fitParts from 'modules/exercise/utils/fitParts';
import fitText from 'modules/exercise/utils/fitText';
import getColumnChoices from 'modules/exercise/utils/getColumnChoices';
import holdsGiven from 'modules/exercise/utils/holdsGiven';
import type { FitDependenciesParams } from './types';

/**
 * Keeps old dependencies that still have the given parts in their places. A
 * column that is not offered any more leaves its place empty, and an added
 * dependency that lost every text goes.
 *
 * @returns `undefined` when the learner has to start over
 */
export default function fitDependencies({
  exercise,
  dependencies,
}: FitDependenciesParams): Dependencies | undefined {
  const { showsGaps, dependencies: given } = exercise;
  if (!holdsGiven({ given, answer: dependencies, showsGaps })) {
    return undefined;
  }
  const offered = getColumnChoices(exercise);

  return fitParts({
    parts: dependencies,
    placeCount: given.length,
    fit: ({ determinants, dependent }, index) => ({
      determinants: determinants.map((text, place) =>
        fitText({ text, offered, given: given[index]?.determinants[place] }),
      ),
      dependent: fitText({
        text: dependent,
        offered,
        given: given[index]?.dependent,
      }),
    }),
    getTexts: ({ determinants, dependent }) => [...determinants, dependent],
  });
}
