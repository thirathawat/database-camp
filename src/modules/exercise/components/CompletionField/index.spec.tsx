import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';
import CompletionField from '.';

const onAnswerChangeSpy = vi.fn();

describe('<CompletionField />', () => {
  describe('normal behavior', () => {
    describe('event', () => {
      it('should report every blank, with the changed one', async () => {
        const user = userEvent.setup();
        render(
          <CompletionField
            id="q1"
            exercise={{
              kind: ExerciseKind.Completion,
              blanks: [
                { id: 'one', before: 'A', after: '' },
                { id: 'two', before: '', after: 'B' },
              ],
              wordBank: ['x'],
            }}
            answer={{
              kind: ExerciseKind.Completion,
              blanks: [{ id: 'one', text: 'x' }],
            }}
            onAnswerChange={onAnswerChangeSpy}
          />,
        );

        await user.selectOptions(
          screen.getByRole('combobox', { name: 'ช่องว่างที่ 2: ___ B' }),
          'x',
        );

        expect(onAnswerChangeSpy).toHaveBeenCalledExactlyOnceWith({
          kind: ExerciseKind.Completion,
          blanks: [
            { id: 'one', text: 'x' },
            { id: 'two', text: 'x' },
          ],
        });
      });
    });
  });
});
