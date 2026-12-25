import { CONTROL_KEY } from 'modules/exercise/keys';
import * as locales from 'modules/exercise/locales';
import type { AnswerProblem, FoundProblems } from 'modules/exercise/types';
import type { Diagram } from 'modules/api/types';

/** Checks the relationships against the tables that the diagram has. */
export default function findRelationshipProblems({
  tables,
  relationships,
}: Diagram): FoundProblems {
  const names = new Set(tables.map((table) => table.name).filter(Boolean));
  const unfit: AnswerProblem[] = [];
  const empty: AnswerProblem[] = [];
  const pairs = new Map<string, string>();
  relationships.forEach((value, relationship) => {
    const label = locales.RELATIONSHIP_LABEL(relationship + 1);
    const fields = [
      ['from', locales.FIRST_TABLE],
      ['cardinality', locales.CARDINALITY],
      ['to', locales.SECOND_TABLE],
    ] as const;
    for (const [field, part] of fields) {
      const control = CONTROL_KEY.relationshipField({ relationship, field });
      const chosen = value[field];
      if (!chosen) {
        const named = { relationship: label, part };
        const message = locales.RELATIONSHIP_PART_EMPTY(named);
        empty.push({ control, message });
      } else if (field !== 'cardinality' && !names.has(chosen)) {
        const named = { relationship: label, table: chosen };
        unfit.push({ control, message: locales.TABLE_GONE(named) });
      }
    }
    if (!names.has(value.from) || !names.has(value.to)) {
      return;
    }
    const pair = JSON.stringify([value.from, value.to].sort());
    const earlier = pairs.get(pair);
    if (earlier) {
      const control = CONTROL_KEY.relationship(relationship);
      const named = { relationship: label, earlier };
      unfit.push({ control, message: locales.PAIR_REPEATED(named) });
    }
    pairs.set(pair, label);
  });
  return { unfit, empty };
}
