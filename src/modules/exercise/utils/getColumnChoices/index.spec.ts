import { describe, expect, it } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';
import getColumnChoices from '.';

describe('getColumnChoices()', () => {
  it.each`
    showsGaps | offered
    ${true}   | ${['name']}
    ${false}  | ${['name', 'guest_id']}
  `(
    'should offer the given columns only to add to, gaps $showsGaps',
    ({ showsGaps, offered }) => {
      const choices = getColumnChoices({
        kind: ExerciseKind.FunctionalDependencies,
        dependencies: [{ determinants: ['guest_id'], dependent: '' }],
        wordBank: ['name'],
        showsGaps,
      });

      expect(choices).toEqual(offered);
    },
  );
});
