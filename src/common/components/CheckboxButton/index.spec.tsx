import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

describe('<CheckboxButton />', async () => {
  const onChangeSpy = vi.fn();

  const { default: CheckboxButton } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should be an unchecked checkbox that shows its short text', () => {
        render(<CheckboxButton>PK</CheckboxButton>);

        const checkbox = screen.getByRole('checkbox', { name: 'PK' });
        expect(checkbox).toHaveProperty('checked', false);
      });

      it('should keep the class name given to it', () => {
        render(<CheckboxButton className="extra">FK</CheckboxButton>);

        const checkbox = screen.getByRole('checkbox');
        expect(checkbox.parentElement?.classList).toContain('extra');
      });
    });

    describe('event', () => {
      it('should toggle and call onChange() when click its text', async () => {
        const user = userEvent.setup();
        render(<CheckboxButton onChange={onChangeSpy}>PK</CheckboxButton>);

        await user.click(screen.getByText('PK'));

        expect(screen.getByRole('checkbox')).toHaveProperty('checked', true);
        expect(onChangeSpy).toHaveBeenCalledOnce();
      });
    });
  });

  describe('full name is given', () => {
    describe('display', () => {
      it('should be named by its full name', () => {
        render(
          <CheckboxButton aria-label="stay, คอลัมน์ guest_id, Primary key">
            PK
          </CheckboxButton>,
        );

        const checkbox = screen.getByRole('checkbox', {
          name: 'stay, คอลัมน์ guest_id, Primary key',
        });
        expect(checkbox).toBeDefined();
        expect(screen.getByText('PK')).toBeDefined();
      });
    });
  });
});
