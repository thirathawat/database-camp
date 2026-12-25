import { describe, expect, it } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';
import getNameChoices from '.';

describe('getNameChoices()', () => {
  it.each`
    showsGaps | tables               | columns
    ${true}   | ${['stay']}          | ${['name']}
    ${false}  | ${['stay', 'guest']} | ${['name', 'guest_id']}
  `(
    'should offer the given names only to add to, gaps $showsGaps',
    ({ showsGaps, tables, columns }) => {
      const choices = getNameChoices({
        kind: ExerciseKind.Diagram,
        start: {
          tables: [
            {
              name: 'guest',
              columns: [
                { name: 'guest_id', isPrimaryKey: true, isForeignKey: false },
              ],
            },
          ],
          relationships: [],
        },
        tables: ['stay'],
        columns: ['name'],
        showsGaps,
      });

      expect(choices).toEqual({ tables, columns });
    },
  );
});
