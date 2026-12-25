import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

describe('<ConfirmHintDialog />', async () => {
  const { default: ConfirmHintDialog } = await import('.');

  const onConfirmSpy = vi.fn();
  const onCloseSpy = vi.fn();

  const renderDialog = () =>
    render(
      <ConfirmHintDialog
        number={2}
        cost={20}
        points={30}
        onConfirm={onConfirmSpy}
        onClose={onCloseSpy}
      />,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should name the cost and what will be left', () => {
        renderDialog();

        expect(
          screen.getByRole('dialog', { name: 'เปิดคำใบ้ที่ 2' }).textContent,
        ).toContain('ใช้ 20 แต้ม เมื่อเปิดแล้วจะเหลือ 10 แต้ม');
      });
    });

    describe('event', () => {
      it.each([
        ['ใช้ 20 แต้มเปิดคำใบ้', onConfirmSpy, onCloseSpy],
        ['ปิด', onCloseSpy, onConfirmSpy],
      ])(
        'should report only what %s means',
        async (name, expectedSpy, otherSpy) => {
          const user = userEvent.setup();
          renderDialog();

          await user.click(screen.getByRole('button', { name }));

          expect(expectedSpy).toHaveBeenCalledOnce();
          expect(otherSpy).not.toHaveBeenCalled();
        },
      );
    });
  });
});
