import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import RelationshipPart from '.';

const onPartChangeSpy = vi.fn();
const options = [{ value: 'guest', label: 'guest' }];

describe('<RelationshipPart />', () => {
  describe('filled by the learner', () => {
    describe('event', () => {
      it('should report the choice with the part it fills', async () => {
        const user = userEvent.setup();
        render(
          <RelationshipPart
            id="q1-relationship-0-from"
            label="ตารางแรก"
            field="from"
            value=""
            options={options}
            isGiven={false}
            onPartChange={onPartChangeSpy}
          />,
        );

        await user.selectOptions(
          screen.getByRole('combobox', { name: 'ตารางแรก' }),
          'guest',
        );

        expect(onPartChangeSpy).toHaveBeenCalledExactlyOnceWith({
          field: 'from',
          value: 'guest',
        });
      });
    });
  });

  describe('given by the exercise', () => {
    describe('display', () => {
      it('should be written out without a list', () => {
        const { container } = render(
          <RelationshipPart
            id="q1-relationship-0-from"
            label="ตารางแรก"
            field="from"
            value="guest"
            options={options}
            isGiven
            onPartChange={onPartChangeSpy}
          />,
        );

        expect(container.textContent).toBe('guest');
        expect(screen.queryByRole('combobox')).toBeNull();
      });
    });
  });
});
