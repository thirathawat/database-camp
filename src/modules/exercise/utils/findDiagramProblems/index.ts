import { CONTROL_KEY } from 'modules/exercise/keys';
import { NO_TABLE } from 'modules/exercise/locales';
import type { FoundProblems } from 'modules/exercise/types';
import findRelationshipProblems from 'modules/exercise/utils/findRelationshipProblems';
import findTableProblems from 'modules/exercise/utils/findTableProblems';
import type { FindDiagramProblemsParams } from './types';

/** Checks a diagram as the server does when it grades it. */
export default function findDiagramProblems({
  exercise,
  diagram,
}: FindDiagramProblemsParams): FoundProblems {
  const tables = findTableProblems({ exercise, tables: diagram.tables });
  const relationships = findRelationshipProblems(diagram);
  const missing =
    diagram.tables.length === 0
      ? [{ control: CONTROL_KEY.addTable, message: NO_TABLE }]
      : [];
  return {
    unfit: [...tables.unfit, ...relationships.unfit],
    empty: [...missing, ...tables.empty, ...relationships.empty],
  };
}
