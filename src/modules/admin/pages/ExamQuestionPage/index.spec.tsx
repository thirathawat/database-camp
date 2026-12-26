import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { createMemoryRouter, Outlet, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import type { StubExamEditingParams } from 'modules/admin/testUtils/stubExamEditing/types';
import type { ExamQuestion } from 'modules/admin/types';
import stubExamEditing from 'modules/admin/testUtils/stubExamEditing';
import createExercise from 'modules/admin/utils/createExercise';
import { ExamKind, ExerciseKind } from 'modules/api/constants';

describe('<ExamQuestionPage />', async () => {
  const { default: ExamQuestionPage } = await import('.');

  const question = (id: string): ExamQuestion => ({
    id,
    topicId: '',
    story: '',
    prompt: `About ${id}?`,
    exercise: null,
  });
  const first = question('entity');
  const second = question('terms');
  const renderPage = (
    questionId: string,
    params: StubExamEditingParams = {},
  ) => {
    const editing = stubExamEditing({
      saved: { questions: [first, second] },
      ...params,
    });
    const Exam = () => {
      const [draft, setDraft] = useState(editing.editor.draft);
      const editor = {
        ...editing.editor,
        draft,
        setDraft: (next: typeof draft) => {
          editing.editor.setDraft(next);
          setDraft(next);
        },
      };
      return <Outlet context={{ ...editing, editor }} />;
    };
    const router = createMemoryRouter(
      [
        {
          path: '/admin/exams/:examId',
          element: <Exam />,
          children: [
            { index: true, element: <p>หน้าแบบทดสอบ</p> },
            { path: 'questions/:questionId', element: <ExamQuestionPage /> },
          ],
        },
      ],
      { initialEntries: [`/admin/exams/exam/questions/${questionId}`] },
    );
    render(<RouterProvider router={router} />);
    return editing.editor;
  };
  const heading = () => screen.getByRole('heading', { level: 1 }).textContent;
  const prompt = () =>
    screen.getByRole<HTMLTextAreaElement>('textbox', {
      name: 'คำถามหรือคำสั่ง',
    });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should be named by its place and show the draft', () => {
        renderPage('terms');

        expect(heading()).toBe('คำถามที่ 2');
        expect(prompt().value).toBe('About terms?');
      });

      it('should not offer a peer review', () => {
        renderPage('terms');

        expect(screen.getByRole('option', { name: /^จับคู่/ })).toBeDefined();
        expect(
          screen.queryByRole('option', { name: /^ตรวจงานออกแบบ/ }),
        ).toBeNull();
      });
    });

    describe('event', () => {
      it('should change only this question', async () => {
        const editor = renderPage('terms');

        await userEvent.type(prompt(), '!');

        expect(editor.setDraft).toHaveBeenCalledExactlyOnceWith({
          ...editor.draft,
          questions: [first, { ...second, prompt: 'About terms?!' }],
        });
      });

      it('should set the exercise of this question', async () => {
        const editor = renderPage('terms');

        await userEvent.selectOptions(
          screen.getByRole('combobox', { name: 'ชนิดของแบบฝึกหัด' }),
          ExerciseKind.Matching,
        );

        expect(editor.setDraft).toHaveBeenCalledExactlyOnceWith({
          ...editor.draft,
          questions: [
            first,
            { ...second, exercise: createExercise(ExerciseKind.Matching) },
          ],
        });
      });

      it('should save the whole exam', async () => {
        const editor = renderPage('terms');

        await userEvent.click(
          screen.getByRole('button', { name: 'บันทึกแบบทดสอบ' }),
        );

        expect(editor.save).toHaveBeenCalledOnce();
      });

      it('should delete the question after asking and go to the exam', async () => {
        const editor = renderPage('terms');
        await userEvent.click(screen.getByRole('button', { name: 'ลบคำถาม' }));
        expect(
          screen.getByRole('dialog', { name: 'ลบคำถาม “คำถามที่ 2” ไหม' }),
        ).toBeDefined();

        await userEvent.click(
          screen.getByRole('button', { name: 'ลบจากแบบทดสอบ' }),
        );

        expect(await screen.findByText('หน้าแบบทดสอบ')).toBeDefined();
        await waitFor(() =>
          expect(editor.setDraft).toHaveBeenCalledExactlyOnceWith({
            ...editor.draft,
            questions: [first],
          }),
        );
      });
    });
  });

  describe.each([
    [true, 1],
    [false, 0],
  ])('exam is published = %s', (isPublished, notes) => {
    describe('display', () => {
      it('should say what a save does to learners only if there are any', () => {
        renderPage('terms', { isPublished });

        expect(screen.queryAllByText(/คำตอบชุดนั้นจะไม่ถูกนับ/)).toHaveLength(notes);
      });
    });
  });

  describe('it is in a placement test', () => {
    describe('event', () => {
      it('should set the topic that it is about', async () => {
        const editor = renderPage('entity', {
          saved: { kind: ExamKind.Placement, questions: [first] },
          topics: [
            {
              id: 'design',
              revision: 1,
              isPublished: false,
              content: { title: 'Design', summary: '', position: 1 },
            },
          ],
        });

        await userEvent.selectOptions(
          screen.getByRole('combobox', { name: 'หัวข้อ' }),
          'Design',
        );

        expect(editor.setDraft).toHaveBeenCalledExactlyOnceWith({
          ...editor.draft,
          questions: [{ ...first, topicId: 'design' }],
        });
      });
    });
  });

  describe('question does not exist', () => {
    describe('display', () => {
      it('should say so', () => {
        renderPage('gone');

        expect(heading()).toBe('ไม่มีคำถามนี้แล้ว');
      });
    });
  });
});
