import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { LocalProblemCode, RefusalCode } from 'modules/api/constants';

describe('<ConflictNotice />', async () => {
  const onDiscardSpy = vi.fn();

  const { default: ApiError } = await import('modules/api/utils/ApiError');
  const { default: ConflictNotice } = await import('.');

  const form = (isConflicting: boolean) => (
    <form aria-label="หัวข้อ">
      <input aria-label="ชื่อ" />
      {isConflicting && <ConflictNotice name="หัวข้อ" onDiscard={onDiscardSpy} />}
    </form>
  );
  const renderForm = (isConflicting = true) => {
    const { rerender } = render(form(isConflicting), {
      wrapper: ({ children }) => (
        <MemoryRouter initialEntries={['/admin/topics/design']}>
          {children}
        </MemoryRouter>
      ),
    });
    return (next: boolean) => rerender(form(next));
  };
  const askToDiscard = () =>
    userEvent.click(screen.getByRole('button', { name: 'ทิ้งสิ่งที่ฉันแก้' }));
  const confirm = () =>
    userEvent.click(screen.getByRole('button', { name: 'ทิ้งแล้วเปิดฉบับล่าสุด' }));

  describe('normal behavior', () => {
    describe('display', () => {
      it('should take the focus from the form that could not be saved', () => {
        const rerender = renderForm(false);
        screen.getByRole('textbox').focus();

        rerender(true);

        const alert = screen.getByRole('alert');
        expect(alert.textContent).toBe('บันทึกไม่ได้ เพราะมีคนแก้หัวข้อนี้หลังจากคุณเปิด');
        expect(document.activeElement).toBe(alert.parentElement);
      });

      it('should lead to the latest in a new tab', () => {
        renderForm();

        const link = screen.getByRole('link', {
          name: 'เปิดฉบับล่าสุดในแท็บใหม่',
        });
        expect(link.getAttribute('href')).toBe('/admin/topics/design');
        expect(link.getAttribute('target')).toBe('_blank');
      });
    });

    describe('event', () => {
      it('should ask before the edit is dropped', async () => {
        renderForm();

        await askToDiscard();
        await userEvent.click(screen.getByRole('button', { name: 'เก็บไว้ก่อน' }));

        expect(screen.queryByRole('dialog')).toBeNull();
        expect(onDiscardSpy).not.toHaveBeenCalled();
      });

      it('should drop the edit when that is confirmed', async () => {
        renderForm();

        await askToDiscard();
        await confirm();

        expect(onDiscardSpy).toHaveBeenCalledOnce();
        expect(screen.queryByRole('dialog')).toBeNull();
      });

      it('should keep the focus in the form when it is over', async () => {
        const rerender = renderForm();
        screen.getByRole('link').focus();

        rerender(false);

        await waitFor(() =>
          expect(document.activeElement).toBe(screen.getByRole('form')),
        );
      });
    });
  });

  describe('latest is being loaded', () => {
    describe('event', () => {
      it('should say so on the button', async () => {
        onDiscardSpy.mockReturnValue(new Promise(() => {}));
        renderForm();

        await askToDiscard();
        await confirm();

        expect(
          screen.getByRole('button', { name: 'กำลังเปิดฉบับล่าสุด' }),
        ).toBeDefined();
      });
    });
  });

  describe('latest could not be loaded', () => {
    describe('event', () => {
      it.each([
        [LocalProblemCode.NoReply, 'เปิดฉบับล่าสุดไม่สำเร็จ สิ่งที่คุณแก้ยังอยู่ในหน้านี้'],
        [RefusalCode.AdminOnly, 'บัญชีนี้ไม่ได้เป็นผู้ดูแลแล้ว'],
        [RefusalCode.NotFound, 'เนื้อหานี้ถูกลบไปแล้ว สิ่งที่กรอกยังอยู่ในหน้านี้'],
      ])('should explain %s', async (code, text) => {
        onDiscardSpy.mockRejectedValue(new ApiError({ code }));
        renderForm();

        await askToDiscard();
        await confirm();

        expect(await screen.findByText(text)).toBeDefined();
      });
    });
  });
});
