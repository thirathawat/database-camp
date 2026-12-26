import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  ContentCollection,
  ContentProblemCode,
  LocalProblemCode,
  RefusalCode,
} from 'modules/api/constants';

describe('<PublicationPanel />', async () => {
  const setPublishedSpy = vi.fn();

  const { default: ApiError } = await import('modules/api/utils/ApiError');
  const { default: PublicationPanel } = await import('.');

  const panel = ({
    isPublished = false,
    hasChanges = false,
    isSaving = false,
    note,
  }: {
    isPublished?: boolean;
    hasChanges?: boolean;
    isSaving?: boolean;
    note?: string;
  }) => (
    <PublicationPanel
      note={note}
      editor={{
        collection: ContentCollection.Lessons,
        saved: { revision: 1, isPublished, content: { title: 'Keys' } },
        hasChanges,
        isSaving,
        setPublished: setPublishedSpy,
      }}
    />
  );
  const renderPanel = (state: Parameters<typeof panel>[0] = {}) => {
    const { rerender } = render(panel(state));
    return (isPublished: boolean) => rerender(panel({ ...state, isPublished }));
  };
  const button = (name: string) => screen.getByRole('button', { name });
  const confirm = () =>
    userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'เลิกเผยแพร่บทเรียน',
      }),
    );

  describe('it is a draft', () => {
    describe('display', () => {
      it('should say who sees it', () => {
        renderPanel();

        expect(
          screen.getByRole('heading', { level: 2, name: 'การเผยแพร่' }),
        ).toBeDefined();
        expect(screen.getByText('บทเรียนนี้เป็นแบบร่าง ผู้เรียนยังไม่เห็น')).toBeDefined();
      });

      it.each([
        ['something is not saved', { hasChanges: true }],
        ['a save is on its way', { isSaving: true }],
      ])('should ask to save first while %s', (_, state) => {
        renderPanel(state);

        expect(screen.getByText('บันทึกสิ่งที่แก้ไว้ก่อน แล้วจึงเผยแพร่ได้')).toBeDefined();
        expect(screen.queryByRole('button')).toBeNull();
      });
    });

    describe('event', () => {
      it('should be published without a question and say so', async () => {
        setPublishedSpy.mockResolvedValue(undefined);
        const show = renderPanel();

        await userEvent.click(button('เผยแพร่บทเรียน'));
        show(true);

        expect(setPublishedSpy).toHaveBeenCalledExactlyOnceWith(true);
        expect((await screen.findByRole('status')).textContent).toBe(
          'เผยแพร่บทเรียนแล้ว ผู้เรียนเห็นแล้ว',
        );
        expect(document.activeElement).toBe(button('เลิกเผยแพร่บทเรียน'));
      });
    });
  });

  describe('it is published', () => {
    describe('display', () => {
      it('should say when learners see a change', () => {
        renderPanel({ isPublished: true });

        expect(
          screen.getByText('บทเรียนนี้เผยแพร่อยู่ ผู้เรียนเห็นสิ่งที่แก้ทันทีที่บันทึก'),
        ).toBeDefined();
      });
    });

    describe('event', () => {
      it('should be withdrawn after a question, also with something unsaved', async () => {
        setPublishedSpy.mockResolvedValue(undefined);
        const show = renderPanel({ isPublished: true, hasChanges: true });
        await userEvent.click(button('เลิกเผยแพร่บทเรียน'));
        expect(
          screen.getByRole('dialog', { name: 'เลิกเผยแพร่บทเรียน “Keys” ไหม' })
            .textContent,
        ).toContain('ผู้เรียนจะไม่เห็นบทเรียนนี้ทันที คุณเผยแพร่อีกครั้งได้');
        expect(setPublishedSpy).not.toHaveBeenCalled();

        await confirm();
        show(false);

        expect(setPublishedSpy).toHaveBeenCalledExactlyOnceWith(false);
        expect(screen.queryByRole('dialog')).toBeNull();
        expect((await screen.findByRole('status')).textContent).toBe(
          'เลิกเผยแพร่บทเรียนแล้ว ผู้เรียนไม่เห็นแล้ว',
        );
      });

      it('should tell what else comes with it, also in the question', async () => {
        renderPanel({ isPublished: true, note: 'เหรียญตรายังอยู่' });
        expect(screen.getByText('เหรียญตรายังอยู่')).toBeDefined();

        await userEvent.click(button('เลิกเผยแพร่บทเรียน'));

        expect(screen.getByRole('dialog').textContent).toContain(
          'เหรียญตรายังอยู่',
        );
      });

      it('should not ask any longer once it is a draft', async () => {
        const show = renderPanel({ isPublished: true });
        await userEvent.click(button('เลิกเผยแพร่บทเรียน'));

        show(false);

        expect(screen.queryByRole('dialog')).toBeNull();
        show(true);
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(setPublishedSpy).not.toHaveBeenCalled();
      });

      it('should stay published when that is refused', async () => {
        renderPanel({ isPublished: true });
        await userEvent.click(button('เลิกเผยแพร่บทเรียน'));

        await userEvent.click(button('เผยแพร่ต่อ'));

        expect(screen.queryByRole('dialog')).toBeNull();
        expect(setPublishedSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('it is on its way', () => {
    describe('display', () => {
      it('should say so on the button', async () => {
        setPublishedSpy.mockReturnValue(new Promise(() => {}));
        renderPanel();

        await userEvent.click(button('เผยแพร่บทเรียน'));

        expect(button('กำลังเผยแพร่')).toBeDefined();
      });
    });
  });

  describe('it failed', () => {
    describe('display', () => {
      it.each([
        [LocalProblemCode.NoReply, 'ยืนยันไม่ได้ว่าเผยแพร่แล้วหรือยัง กดเผยแพร่อีกครั้งได้'],
        [
          RefusalCode.RevisionChanged,
          'เนื้อหานี้เปลี่ยนไปหลังจากคุณเปิด โหลดหน้านี้ใหม่เพื่อดูฉบับล่าสุดก่อน',
        ],
        [RefusalCode.AdminOnly, 'บัญชีนี้ไม่ได้เป็นผู้ดูแลแล้ว'],
      ])('should explain %s', async (code, text) => {
        setPublishedSpy.mockRejectedValue(new ApiError({ code }));
        renderPanel();

        await userEvent.click(button('เผยแพร่บทเรียน'));

        expect((await screen.findByRole('alert')).textContent).toBe(text);
        expect(screen.getByRole('status').textContent).toBe('');
      });

      it('should explain a withdrawal without a reply', async () => {
        setPublishedSpy.mockRejectedValue(
          new ApiError({ code: LocalProblemCode.NoReply }),
        );
        renderPanel({ isPublished: true });
        await userEvent.click(button('เลิกเผยแพร่บทเรียน'));

        await confirm();

        expect((await screen.findByRole('alert')).textContent).toBe(
          'ยืนยันไม่ได้ว่าเลิกเผยแพร่แล้วหรือยัง กดเลิกเผยแพร่อีกครั้งได้',
        );
      });

      it('should leave missing parts to the summary of the page', async () => {
        setPublishedSpy.mockRejectedValue(
          new ApiError({
            code: RefusalCode.ContentIncomplete,
            problems: [{ path: 'text', code: ContentProblemCode.Missing }],
          }),
        );
        renderPanel();

        await userEvent.click(button('เผยแพร่บทเรียน'));

        expect(setPublishedSpy).toHaveBeenCalledOnce();
        expect(screen.queryByRole('alert')).toBeNull();
      });
    });
  });
});
