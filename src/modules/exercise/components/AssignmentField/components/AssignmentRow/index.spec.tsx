import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import AssignmentRow from '.';

const onValueChangeSpy = vi.fn();

describe('<AssignmentRow />', () => {
  describe('normal behavior', () => {
    describe('event', () => {
      it('should report the chosen text with the place of its item', async () => {
        const user = userEvent.setup();
        render(
          <AssignmentRow
            id="q1-item-1"
            index={1}
            item="Relation"
            value=""
            options={[{ value: 'Table', label: 'Table' }]}
            onValueChange={onValueChangeSpy}
          />,
        );

        await user.selectOptions(
          screen.getByRole('combobox', { name: 'Relation' }),
          'Table',
        );

        expect(onValueChangeSpy).toHaveBeenCalledExactlyOnceWith({
          index: 1,
          value: 'Table',
        });
      });
    });
  });
});
