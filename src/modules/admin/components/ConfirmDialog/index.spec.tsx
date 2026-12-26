import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

describe('<ConfirmDialog />', async () => {
  const onConfirmSpy = vi.fn();
  const onCloseSpy = vi.fn();

  const { default: ConfirmDialog } = await import('.');

  const renderDialog = () =>
    render(
      <ConfirmDialog
        title="ลบไหม"
        confirmLabel="ลบ"
        closeLabel="ไม่ลบ"
        onConfirm={onConfirmSpy}
        onClose={onCloseSpy}
      >
        กู้คืนไม่ได้
      </ConfirmDialog>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should ask with what follows from it', () => {
        renderDialog();

        expect(
          screen.getByRole('dialog', { name: 'ลบไหม' }).textContent,
        ).toContain('กู้คืนไม่ได้');
      });
    });

    describe('event', () => {
      it.each([
        ['ลบ', 1, 0],
        ['ไม่ลบ', 0, 1],
      ])('should answer when %s is pressed', async (name, confirms, closes) => {
        renderDialog();

        await userEvent.click(screen.getByRole('button', { name }));

        expect(onConfirmSpy).toHaveBeenCalledTimes(confirms);
        expect(onCloseSpy).toHaveBeenCalledTimes(closes);
      });
    });
  });
});
