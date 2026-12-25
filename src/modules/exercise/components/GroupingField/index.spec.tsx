import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';
import GroupingField from '.';

const onAnswerChangeSpy = vi.fn();

describe('<GroupingField />', () => {
  describe('normal behavior', () => {
    describe('event', () => {
      it('should report a group for every item', async () => {
        const user = userEvent.setup();
        render(
          <GroupingField
            id="q1"
            exercise={{
              kind: ExerciseKind.Grouping,
              groups: ['Entity'],
              items: ['Guest', 'Room'],
            }}
            answer={{
              kind: ExerciseKind.Grouping,
              items: [{ item: 'Guest', group: 'Entity' }],
            }}
            onAnswerChange={onAnswerChangeSpy}
          />,
        );

        await user.selectOptions(
          screen.getByRole('combobox', { name: 'Room' }),
          'Entity',
        );

        expect(onAnswerChangeSpy).toHaveBeenCalledExactlyOnceWith({
          kind: ExerciseKind.Grouping,
          items: [
            { item: 'Guest', group: 'Entity' },
            { item: 'Room', group: 'Entity' },
          ],
        });
      });
    });
  });
});
