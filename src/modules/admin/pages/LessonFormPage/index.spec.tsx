import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import type { LessonEditing } from 'modules/admin/hooks/useLessonEditing/types';
import stubLessonEditing from 'modules/admin/testUtils/stubLessonEditing';

describe('<LessonFormPage />', async () => {
  const { default: LessonFormPage } = await import('.');

  const activity = {
    id: 'choice',
    title: 'Choice',
    story: '',
    prompt: '',
    points: 10,
    exercise: null,
    hints: [],
  };
  const renderPage = (
    editing: LessonEditing = stubLessonEditing({
      draft: { title: 'All keys' },
    }),
    hash = '',
  ) => {
    render(
      <MemoryRouter initialEntries={[`/${hash}`]}>
        <Routes>
          <Route element={<Outlet context={editing} />}>
            <Route path="/" element={<LessonFormPage />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
    return editing;
  };
  const title = () =>
    screen.getByRole<HTMLInputElement>('textbox', { name: 'ชื่อบทเรียน' });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should be named as the lesson is saved and show the draft', () => {
        renderPage();

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
          'Keys',
        );
        expect(screen.getByText('เผยแพร่แล้ว')).toBeDefined();
        expect(title().value).toBe('All keys');
      });
    });

    describe('event', () => {
      it('should save with the button', async () => {
        const { editor } = renderPage();

        await userEvent.click(
          screen.getByRole('button', { name: 'บันทึกบทเรียน' }),
        );

        expect(editor.save).toHaveBeenCalledOnce();
      });

      it('should change the draft', async () => {
        const { editor } = renderPage();

        await userEvent.type(title(), 's');

        expect(editor.setDraft).toHaveBeenCalledExactlyOnceWith({
          ...editor.draft,
          title: 'All keyss',
        });
      });

      it('should put the activities in another order', async () => {
        const other = { ...activity, id: 'match', title: 'Match' };
        const { editor } = renderPage(
          stubLessonEditing({ saved: { activities: [activity, other] } }),
        );

        await userEvent.click(
          screen.getByRole('button', { name: 'เลื่อนกิจกรรมที่ 1 ลง' }),
        );

        expect(editor.setDraft).toHaveBeenCalledExactlyOnceWith({
          ...editor.draft,
          activities: [other, activity],
        });
      });

      it('should withdraw the lesson', async () => {
        const { editor } = renderPage(stubLessonEditing());
        const withdraw = 'เลิกเผยแพร่บทเรียน';
        await userEvent.click(screen.getByRole('button', { name: withdraw }));

        await userEvent.click(
          within(screen.getByRole('dialog')).getByRole('button', {
            name: withdraw,
          }),
        );

        expect(editor.setPublished).toHaveBeenCalledExactlyOnceWith(false);
      });

      it('should tell the editor once the lesson is deleted', async () => {
        const { editor, onDelete } = renderPage();
        await userEvent.click(screen.getByRole('button', { name: 'ลบบทเรียน' }));

        await userEvent.click(
          screen.getByRole('button', { name: 'ลบบทเรียนนี้ถาวร' }),
        );

        expect(editor.remove).toHaveBeenCalledOnce();
        await waitFor(() => expect(onDelete).toHaveBeenCalledOnce());
      });
    });
  });

  describe.each([
    [true, 'ผู้เรียนจะไม่เห็นบทเรียนนี้ทันที และกู้คืนไม่ได้'],
    [false, 'ลบแล้วกู้คืนไม่ได้'],
  ])('lesson is published = %s', (isPublished, text) => {
    describe('display', () => {
      it('should say what deleting it does', () => {
        renderPage(stubLessonEditing({ isPublished }));

        expect(screen.getByText(text)).toBeDefined();
      });
    });
  });

  describe('address names a part', () => {
    describe('display', () => {
      it.each([
        ['#title', title],
        [
          '#activities',
          () => screen.getByRole('button', { name: 'เพิ่มกิจกรรม' }),
        ],
      ])('should go to %s', async (hash, find) => {
        renderPage(undefined, hash);

        await vi.waitFor(() => expect(document.activeElement).toBe(find()));
      });
    });
  });
});
