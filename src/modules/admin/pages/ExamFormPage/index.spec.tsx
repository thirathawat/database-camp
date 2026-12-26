import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import type { ExamEditing } from 'modules/admin/hooks/useExamEditing/types';
import stubExamEditing from 'modules/admin/testUtils/stubExamEditing';
import { ExamKind } from 'modules/api/constants';

describe('<ExamFormPage />', async () => {
  const { default: ExamFormPage } = await import('.');

  const question = {
    id: 'entity',
    topicId: '',
    story: '',
    prompt: 'Which one?',
    exercise: null,
  };
  const renderPage = (
    editing: ExamEditing = stubExamEditing({ draft: { title: 'All' } }),
    hash = '',
  ) => {
    render(
      <MemoryRouter initialEntries={[`/${hash}`]}>
        <Routes>
          <Route element={<Outlet context={editing} />}>
            <Route path="/" element={<ExamFormPage />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
    return editing;
  };
  const title = () =>
    screen.getByRole<HTMLInputElement>('textbox', { name: 'ชื่อแบบทดสอบ' });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should be named as the exam is saved and show the draft', () => {
        renderPage();

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
          'Design exam',
        );
        expect(title().value).toBe('All');
      });
    });

    describe('event', () => {
      it('should save with the button', async () => {
        const { editor } = renderPage();

        await userEvent.click(
          screen.getByRole('button', { name: 'บันทึกแบบทดสอบ' }),
        );

        expect(editor.save).toHaveBeenCalledOnce();
      });

      it('should change the draft', async () => {
        const { editor } = renderPage();

        await userEvent.type(title(), 's');

        expect(editor.setDraft).toHaveBeenCalledExactlyOnceWith({
          ...editor.draft,
          title: 'Alls',
        });
      });

      it('should put the questions in another order', async () => {
        const other = { ...question, id: 'terms' };
        const { editor } = renderPage(
          stubExamEditing({ saved: { questions: [question, other] } }),
        );

        await userEvent.click(
          screen.getByRole('button', { name: 'เลื่อนคำถามที่ 1 ลง' }),
        );

        expect(editor.setDraft).toHaveBeenCalledExactlyOnceWith({
          ...editor.draft,
          questions: [other, question],
        });
      });
    });
  });

  describe('exam is published', () => {
    describe('display', () => {
      it('should say what a change does to learners and why it has to stay', () => {
        renderPage();

        expect(screen.getByText('เผยแพร่แล้ว')).toBeDefined();
        expect(screen.getByText(/คำตอบชุดนั้นจะไม่ถูกนับ/)).toBeDefined();
        expect(
          screen.getByText(/^ลบไม่ได้ เพราะแบบทดสอบนี้เคยเผยแพร่แล้ว/),
        ).toBeDefined();
        expect(screen.queryByRole('button', { name: 'ลบแบบทดสอบ' })).toBeNull();
      });
    });
  });

  describe('exam is a draft', () => {
    describe('display', () => {
      it.each([
        [
          ExamKind.Topic,
          'เผยแพร่แล้วจะลบแบบทดสอบนี้หรือเปลี่ยนหัวข้อไม่ได้อีก แม้เลิกเผยแพร่ ผู้เรียนที่ยังไม่ผ่านแบบทดสอบนี้จะทำแบบทดสอบท้ายคอร์สไม่ได้จนกว่าจะผ่าน',
        ],
        [ExamKind.Final, 'เผยแพร่แล้วจะลบแบบทดสอบนี้ไม่ได้อีก แม้เลิกเผยแพร่'],
      ])('should say what publishing a %s exam brings', (kind, text) => {
        renderPage(stubExamEditing({ isPublished: false, saved: { kind } }));

        expect(screen.getByText(text)).toBeDefined();
        expect(screen.getByText('แบบร่าง')).toBeDefined();
      });
    });

    describe('event', () => {
      it('should tell the editor once it is deleted', async () => {
        const { editor, onDelete } = renderPage(
          stubExamEditing({ isPublished: false }),
        );
        await userEvent.click(
          screen.getByRole('button', { name: 'ลบแบบทดสอบ' }),
        );

        await userEvent.click(
          screen.getByRole('button', { name: 'ลบแบบทดสอบนี้ถาวร' }),
        );

        expect(editor.remove).toHaveBeenCalledOnce();
        await waitFor(() => expect(onDelete).toHaveBeenCalledOnce());
      });
    });
  });

  describe('exam was withdrawn', () => {
    describe('display', () => {
      it.each([
        [
          ExamKind.Topic,
          ['ผู้เรียนที่ยังไม่ผ่านแบบทดสอบนี้จะทำแบบทดสอบท้ายคอร์สไม่ได้จนกว่าจะผ่าน'],
        ],
        [ExamKind.Final, []],
      ])(
        'should have to stay, and only say what publishing a %s exam again brings',
        (kind, notes) => {
          renderPage(
            stubExamEditing({
              isPublished: false,
              wasPublished: true,
              saved: { kind },
            }),
          );

          expect(
            screen
              .queryAllByText(/จนกว่าจะผ่าน|^เผยแพร่แล้วจะ/)
              .map(({ textContent }) => textContent),
          ).toEqual(notes);
          expect(
            screen.queryByRole('button', { name: 'ลบแบบทดสอบ' }),
          ).toBeNull();
        },
      );
    });
  });

  describe('exam was published in a topic that is gone', () => {
    describe('display', () => {
      it('should let another topic be chosen until it is saved', () => {
        renderPage(
          stubExamEditing({
            saved: { topicId: 'gone' },
            draft: { topicId: 'design' },
            topics: [
              {
                id: 'design',
                revision: 1,
                isPublished: false,
                content: { title: 'Design', summary: '', position: 1 },
              },
            ],
          }),
        );

        expect(
          screen.getByRole<HTMLSelectElement>('combobox', { name: 'หัวข้อ' })
            .value,
        ).toBe('design');
      });
    });
  });

  describe('address names a part', () => {
    describe('display', () => {
      it.each([
        ['#title', title],
        [
          '#badge.name',
          () => screen.getByRole('textbox', { name: 'ชื่อเหรียญตรา' }),
        ],
        ['#questions', () => screen.getByRole('button', { name: 'เพิ่มคำถาม' })],
      ])('should go to %s', async (hash, find) => {
        renderPage(undefined, hash);

        await vi.waitFor(() => expect(document.activeElement).toBe(find()));
      });
    });
  });
});
