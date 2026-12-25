import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';
import MatchingField from '.';

const onAnswerChangeSpy = vi.fn();

describe('<MatchingField />', () => {
  describe('normal behavior', () => {
    describe('event', () => {
      it('should report a pair for every item on the left', async () => {
        const user = userEvent.setup();
        render(
          <MatchingField
            id="q1"
            exercise={{
              kind: ExerciseKind.Matching,
              lefts: ['Attribute', 'Relation'],
              rights: ['Table'],
            }}
            answer={{ kind: ExerciseKind.Matching, pairs: [] }}
            onAnswerChange={onAnswerChangeSpy}
          />,
        );

        await user.selectOptions(
          screen.getByRole('combobox', { name: 'Relation' }),
          'Table',
        );

        expect(onAnswerChangeSpy).toHaveBeenCalledExactlyOnceWith({
          kind: ExerciseKind.Matching,
          pairs: [
            { left: 'Attribute', right: '' },
            { left: 'Relation', right: 'Table' },
          ],
        });
      });
    });
  });
});
