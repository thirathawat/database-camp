import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { EditorNotice } from 'modules/admin/constants';
import {
  ContentCollection,
  LocalProblemCode,
  RefusalCode,
} from 'modules/api/constants';
import styles from './styles.module.css';
import type { SaveSectionProps } from './types';

describe('<SaveSection />', async () => {
  const openLatestSpy = vi.fn();

  const { default: SaveSection } = await import('.');

  const defaultEditor: SaveSectionProps['editor'] = {
    collection: ContentCollection.Topics,
    saved: { isPublished: false },
    hasChanges: false,
    isSaving: false,
    hasConflict: false,
    openLatest: openLatestSpy,
  };
  const form = (
    editor: Partial<SaveSectionProps['editor']>,
    isSticky?: boolean,
  ) => (
    <form aria-label="หัวข้อ">
      <SaveSection
        editor={{ ...defaultEditor, ...editor }}
        isSticky={isSticky}
      />
    </form>
  );
  const renderSection = (
    editor: Partial<SaveSectionProps['editor']> = {},
    isSticky?: boolean,
  ) => {
    const { rerender } = render(form(editor, isSticky), {
      wrapper: ({ children }) => (
        <MemoryRouter initialEntries={['/admin/topics/design']}>
          {children}
        </MemoryRouter>
      ),
    });
    return (next: Partial<SaveSectionProps['editor']>) => rerender(form(next));
  };
  const save = () => screen.getByRole('button', { name: 'บันทึกหัวข้อ' });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should offer to save and claim nothing', () => {
        renderSection();

        expect(save().getAttribute('type')).toBe('submit');
        expect(screen.getByRole('status').textContent).toBe('');
      });
    });
  });

  describe('something is not saved', () => {
    describe('display', () => {
      it('should say so in place of an earlier notice', () => {
        renderSection({ hasChanges: true, notice: EditorNotice.Saved });

        expect(screen.getByText('ยังไม่ได้บันทึก')).toBeDefined();
        expect(screen.getByRole('status').textContent).toBe('');
      });
    });
  });

  describe('something is not saved in a published document', () => {
    describe('display', () => {
      it('should also tell when learners see it', () => {
        renderSection({ hasChanges: true, saved: { isPublished: true } });

        expect(screen.getByText('ยังไม่ได้บันทึก ผู้เรียนเห็นทันทีที่บันทึก')).toBeDefined();
      });
    });
  });

  describe.each([
    {
      name: 'something is not saved',
      editor: { hasChanges: true },
      isSticky: true,
      isInView: true,
    },
    {
      name: 'everything is saved',
      editor: {},
      isSticky: true,
      isInView: false,
    },
    {
      name: 'somebody else changed it',
      editor: { hasChanges: true, hasConflict: true },
      isSticky: true,
      isInView: false,
    },
    {
      name: 'something is not saved',
      editor: { hasChanges: true },
      isSticky: undefined,
      isInView: false,
    },
  ])('$name, isSticky = $isSticky', ({ editor, isSticky, isInView }) => {
    describe('display', () => {
      it(`should ${isInView ? '' : 'not '}stay in view`, () => {
        renderSection(editor, isSticky);

        expect(
          screen
            .getByRole('status')
            .parentElement?.classList.contains(styles.sticky ?? ''),
        ).toBe(isInView);
      });
    });
  });

  describe.each([
    [EditorNotice.Saved, 'บันทึกหัวข้อแล้ว'],
    [EditorNotice.LatestOpened, 'เปิดฉบับล่าสุดแล้ว'],
  ])('notice = %s', (notice, text) => {
    describe('display', () => {
      it('should tell what was done', () => {
        renderSection({ notice });

        expect(screen.getByRole('status').textContent).toBe(text);
      });
    });
  });

  describe('it is being saved', () => {
    describe('display', () => {
      it('should say so on the button', () => {
        renderSection({ hasChanges: true, isSaving: true });

        expect(screen.getByRole('button', { name: 'กำลังบันทึก' })).toBeDefined();
      });
    });
  });

  describe('saving failed', () => {
    describe('display', () => {
      it.each([
        [LocalProblemCode.NoReply, 'ยืนยันไม่ได้ว่าบันทึกแล้วหรือยัง กดบันทึกอีกครั้งได้'],
        [RefusalCode.TooLarge, 'ข้อความยาวเกินกว่าที่ระบบรับได้'],
      ])('should explain %s', (code, text) => {
        renderSection({ hasChanges: true, problem: { code } });

        expect(screen.getByRole('alert').textContent).toBe(text);
        expect(save()).toBeDefined();
      });

      it('should keep the button in view, which the message pushed down', () => {
        const rerender = renderSection({ hasChanges: true });
        const scrollSpy = vi.spyOn(save(), 'scrollIntoView');

        rerender({ problem: { code: RefusalCode.TooLarge } });

        expect(scrollSpy).toHaveBeenCalledExactlyOnceWith({ block: 'nearest' });
      });
    });
  });

  describe('somebody else changed it', () => {
    describe('display', () => {
      it('should say what to do in place of the button', () => {
        renderSection({ hasChanges: true, hasConflict: true });

        expect(screen.queryByRole('button', { name: 'บันทึกหัวข้อ' })).toBeNull();
        expect(screen.getByRole('alert').textContent).toContain(
          'บันทึกไม่ได้ เพราะมีคนแก้หัวข้อนี้หลังจากคุณเปิด',
        );
      });
    });

    describe('event', () => {
      it('should open the latest when the edit is dropped', async () => {
        renderSection({ hasConflict: true });

        await userEvent.click(
          screen.getByRole('button', { name: 'ทิ้งสิ่งที่ฉันแก้' }),
        );
        await userEvent.click(
          screen.getByRole('button', { name: 'ทิ้งแล้วเปิดฉบับล่าสุด' }),
        );

        expect(openLatestSpy).toHaveBeenCalledOnce();
      });
    });
  });
});
