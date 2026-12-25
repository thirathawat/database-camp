import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import AssignmentField from '.';

const onValuesChangeSpy = vi.fn();

describe('<AssignmentField />', () => {
  describe('normal behavior', () => {
    describe('event', () => {
      it('should change the text of one item only', async () => {
        const user = userEvent.setup();
        render(
          <AssignmentField
            id="q1"
            items={['Attribute', 'Relation']}
            options={['Column', 'Table']}
            values={['Column', '']}
            onValuesChange={onValuesChangeSpy}
          />,
        );

        await user.selectOptions(
          screen.getByRole('combobox', { name: 'Relation' }),
          'Table',
        );

        expect(onValuesChangeSpy).toHaveBeenCalledExactlyOnceWith([
          'Column',
          'Table',
        ]);
      });
    });
  });
});
