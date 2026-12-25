import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

describe('<Choice />', async () => {
  const onChangeSpy = vi.fn();

  const { default: Choice } = await import('.');

  describe.each`
    type
    ${'radio'}
    ${'checkbox'}
  `('type = $type', ({ type }) => {
    describe('display', () => {
      it('should be that control, named by its text', () => {
        render(<Choice type={type}>guest_id</Choice>);

        expect(screen.getByRole(type, { name: 'guest_id' })).toBeDefined();
      });
    });

    describe('event', () => {
      it('should choose it and call onChange() when click the card', async () => {
        const user = userEvent.setup();
        render(
          <Choice type={type} onChange={onChangeSpy}>
            guest_id
          </Choice>,
        );

        await user.click(screen.getByText('guest_id'));

        expect(screen.getByRole(type)).toHaveProperty('checked', true);
        expect(onChangeSpy).toHaveBeenCalledOnce();
      });
    });
  });

  describe('class name is given', () => {
    describe('display', () => {
      it('should keep it on the card', () => {
        render(
          <Choice type="radio" className="extra">
            phone
          </Choice>,
        );

        const card = screen.getByRole('radio').parentElement;
        expect(card?.classList).toContain('extra');
      });
    });
  });
});
