import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';
import OptionsField from '.';

const onAnswerChangeSpy = vi.fn();

describe('<OptionsField />', () => {
  describe('several can be chosen', () => {
    describe('event', () => {
      it('should add an option to the chosen ones', async () => {
        const user = userEvent.setup();
        render(
          <OptionsField
            id="q1"
            exercise={{
              kind: ExerciseKind.MultipleChoice,
              options: [
                { id: 'a', text: 'Guest' },
                { id: 'b', text: 'Room' },
              ],
              choosesSeveral: true,
            }}
            answer={{ kind: ExerciseKind.MultipleChoice, optionIds: ['a'] }}
            onAnswerChange={onAnswerChangeSpy}
          />,
        );

        await user.click(screen.getByRole('checkbox', { name: 'Room' }));

        expect(onAnswerChangeSpy).toHaveBeenCalledExactlyOnceWith({
          kind: ExerciseKind.MultipleChoice,
          optionIds: ['a', 'b'],
        });
      });
    });
  });
});
