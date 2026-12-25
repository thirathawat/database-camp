import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import TextSelect from '.';

const onValueChangeSpy = vi.fn();
const options = [{ value: 'ONE', label: 'หนึ่ง' }];

describe('<TextSelect />', () => {
  describe('normal behavior', () => {
    describe('display', () => {
      it('should offer the choices in the shared list and nothing beside it', () => {
        const { container } = render(
          <TextSelect
            aria-label="ชนิด"
            id="kind"
            value="ONE"
            options={options}
            onValueChange={onValueChangeSpy}
          />,
        );

        expect(screen.getByRole('combobox').id).toBe('kind');
        expect(container.textContent).toBe('เลือกหนึ่ง');
      });
    });

    describe('event', () => {
      it('should report the chosen value, also the empty one', async () => {
        const user = userEvent.setup();
        render(
          <TextSelect
            aria-label="ชนิด"
            value="ONE"
            options={options}
            onValueChange={onValueChangeSpy}
          />,
        );

        await user.selectOptions(screen.getByRole('combobox'), '');

        expect(onValueChangeSpy).toHaveBeenCalledExactlyOnceWith('');
      });
    });
  });

  describe('value that is not offered', () => {
    describe('display', () => {
      it('should still show it, so that it can be seen and changed', () => {
        render(
          <TextSelect
            aria-label="ชนิด"
            value="gone"
            options={options}
            onValueChange={onValueChangeSpy}
          />,
        );

        expect(screen.getByRole('combobox')).toHaveProperty('value', 'gone');
      });
    });
  });
});
