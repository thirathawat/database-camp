import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  ContentCollection,
  LocalProblemCode,
  RefusalCode,
} from 'modules/api/constants';

describe('<DeletePanel />', async () => {
  const removeSpy = vi.fn();
  const onDeleteSpy = vi.fn();

  const { default: ApiError } = await import('modules/api/utils/ApiError');
  const { default: DeletePanel } = await import('.');

  const panel = (revision: number, title = 'Design', isKept = false) => (
    <DeletePanel
      editor={{
        collection: ContentCollection.Topics,
        saved: { revision, content: { title } },
        remove: removeSpy,
      }}
      note="ลบได้เมื่อไม่มีบทเรียน"
      isKept={isKept}
      onDelete={onDeleteSpy}
    />
  );
  const renderPanel = () => {
    const { rerender } = render(panel(1));
    return (revision: number) => rerender(panel(revision));
  };
  const ask = () =>
    userEvent.click(screen.getByRole('button', { name: 'ลบหัวข้อ' }));
  const confirm = async () => {
    await ask();
    await userEvent.click(screen.getByRole('button', { name: 'ลบหัวข้อนี้ถาวร' }));
  };

  describe('normal behavior', () => {
    describe('display', () => {
      it('should say when it can be deleted', () => {
        renderPanel();

        expect(
          screen.getByRole('heading', { level: 2, name: 'ลบหัวข้อนี้' }),
        ).toBeDefined();
        expect(screen.getByText('ลบได้เมื่อไม่มีบทเรียน')).toBeDefined();
      });
    });

    describe('event', () => {
      it('should ask with the name of what goes', async () => {
        renderPanel();

        await ask();

        expect(
          screen.getByRole('dialog', { name: 'ลบหัวข้อ “Design” ไหม' })
            .textContent,
        ).toContain('ลบแล้วกู้คืนไม่ได้');
        expect(removeSpy).not.toHaveBeenCalled();
      });

      it('should ask in words also when it has no title', async () => {
        render(panel(1, ' '));

        await ask();

        expect(
          screen.getByRole('dialog', {
            name: 'ลบหัวข้อ “หัวข้อที่ยังไม่มีชื่อ” ไหม',
          }),
        ).toBeDefined();
      });

      it('should delete nothing when that is refused', async () => {
        renderPanel();
        await ask();

        await userEvent.click(screen.getByRole('button', { name: 'ไม่ลบ' }));

        expect(screen.queryByRole('dialog')).toBeNull();
        expect(removeSpy).not.toHaveBeenCalled();
      });

      it('should tell the page once it is deleted', async () => {
        renderPanel();

        await confirm();

        expect(removeSpy).toHaveBeenCalledOnce();
        await waitFor(() => expect(onDeleteSpy).toHaveBeenCalledOnce());
      });
    });
  });

  describe('it has to stay', () => {
    describe('display', () => {
      it('should say why and offer nothing', () => {
        render(
          <DeletePanel
            editor={{
              collection: ContentCollection.Exams,
              saved: { revision: 1, content: { title: 'Final' } },
              remove: removeSpy,
            }}
            note="ลบไม่ได้"
            isKept
            onDelete={onDeleteSpy}
          />,
        );

        expect(screen.getByText('ลบไม่ได้')).toBeDefined();
        expect(screen.queryByRole('button')).toBeNull();
      });

      it('should no longer ask when that turns out while the question is open', async () => {
        const { rerender } = render(panel(1));
        await ask();

        rerender(panel(1, 'Design', true));

        expect(screen.queryByRole('dialog')).toBeNull();
      });
    });
  });

  describe('it is being deleted', () => {
    describe('display', () => {
      it('should say so on the button', async () => {
        removeSpy.mockReturnValue(new Promise(() => {}));
        renderPanel();

        await confirm();

        expect(screen.getByRole('button', { name: 'กำลังลบ' })).toBeDefined();
      });
    });
  });

  describe('it could not be deleted', () => {
    describe('event', () => {
      it.each([
        [LocalProblemCode.NoReply, 'ยืนยันไม่ได้ว่าลบแล้วหรือยัง กดลบอีกครั้งได้'],
        [
          RefusalCode.TopicInUse,
          'ลบหัวข้อนี้ไม่ได้ เพราะยังมีบทเรียนหรือแบบทดสอบที่ใช้หัวข้อนี้',
        ],
        [
          RefusalCode.RevisionChanged,
          'เนื้อหานี้เปลี่ยนไปหลังจากคุณเปิด โหลดหน้านี้ใหม่เพื่อดูฉบับล่าสุดก่อน',
        ],
      ])('should explain %s and stay', async (code, text) => {
        removeSpy.mockRejectedValue(new ApiError({ code }));
        renderPanel();

        await confirm();

        expect((await screen.findByRole('alert')).textContent).toBe(text);
        expect(onDeleteSpy).not.toHaveBeenCalled();
      });

      it('should say so also when it was saved in the meantime', async () => {
        let refuse: (error: unknown) => void = () => {};
        removeSpy.mockReturnValue(
          new Promise((_resolve, reject) => {
            refuse = reject;
          }),
        );
        const show = renderPanel();
        await confirm();
        show(2);

        refuse(new ApiError({ code: RefusalCode.RevisionChanged }));

        expect(await screen.findByRole('alert')).toBeDefined();
      });

      it('should no longer say so once the page has another version', async () => {
        removeSpy.mockRejectedValue(
          new ApiError({ code: RefusalCode.RevisionChanged }),
        );
        const show = renderPanel();
        await confirm();
        await screen.findByRole('alert');

        show(2);

        expect(screen.queryByRole('alert')).toBeNull();
      });
    });
  });
});
