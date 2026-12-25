import type { Diagram } from 'modules/api/types';
import fitParts from 'modules/exercise/utils/fitParts';
import fitText from 'modules/exercise/utils/fitText';
import getNameChoices from 'modules/exercise/utils/getNameChoices';
import getAllowedNames from 'modules/exercise/utils/getAllowedNames';
import holdsGiven from 'modules/exercise/utils/holdsGiven';
import type { FitDiagramParams } from './types';

/**
 * Keeps an old diagram that still has the given parts in their places. A name
 * that is not offered any more leaves its place empty, and an added table or
 * relationship that lost every name goes.
 *
 * @returns `undefined` when the learner has to start over
 */
export default function fitDiagram({
  exercise,
  diagram,
}: FitDiagramParams): Diagram | undefined {
  const { start, showsGaps } = exercise;
  if (!holdsGiven({ given: start, answer: diagram, showsGaps })) {
    return undefined;
  }
  const offered = getNameChoices(exercise);
  // NOTE: A relationship joins tables of the diagram, given ones included.
  const relatable = getAllowedNames(exercise).tables;
  const fitSide = (text: string) => fitText({ text, offered: relatable });

  const tables = fitParts({
    parts: diagram.tables,
    placeCount: start.tables.length,
    fit: ({ name, columns }, index) => ({
      name: fitText({
        text: name,
        offered: offered.tables,
        given: start.tables[index]?.name,
      }),
      columns: columns.map((column, place) => ({
        ...column,
        name: fitText({
          text: column.name,
          offered: offered.columns,
          given: start.tables[index]?.columns[place]?.name,
        }),
      })),
    }),
    getTexts: ({ name, columns }) => [
      name,
      ...columns.map((column) => column.name),
    ],
  });
  const relationships = fitParts({
    parts: diagram.relationships,
    placeCount: start.relationships.length,
    fit: ({ from, to, cardinality }) => ({
      from: fitSide(from),
      to: fitSide(to),
      cardinality,
    }),
    getTexts: ({ from, to }) => [from, to],
  });
  return { tables, relationships };
}
