import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import RemoveButton from '.';

const onClickSpy = vi.fn();

describe('<RemoveButton />', () => {
  describe('normal behavior', () => {
    describe('event', () => {
      it('should name what it removes and report the press', async () => {
        const user = userEvent.setup();
        render(
          <RemoveButton aria-label="ลบตาราง guest" onClick={onClickSpy} />,
        );

        await user.click(screen.getByRole('button', { name: 'ลบตาราง guest' }));

        expect(onClickSpy).toHaveBeenCalledOnce();
      });
    });
  });
});
