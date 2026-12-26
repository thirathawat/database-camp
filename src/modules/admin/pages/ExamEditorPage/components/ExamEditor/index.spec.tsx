import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, Link, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import {
  ContentProblemCode,
  ExamKind,
  RefusalCode,
} from 'modules/api/constants';

describe('<ExamEditor />', async () => {
  const saveDocumentSpy = vi.fn();
  const withdrawDocumentSpy = vi.fn();
  vi.doMock('modules/api/services/saveDocument', () => ({
    default: saveDocumentSpy,
  }));
  vi.doMock('modules/api/services/withdrawDocument', () => ({
    default: withdrawDocumentSpy,
  }));

  const { default: ApiError } = await import('modules/api/utils/ApiError');
  const { default: useExamEditing } =
    await import('modules/admin/hooks/useExamEditing');
  const { default: ExamEditor } = await import('.');

  const Page = () => {
    const { editor, errorOf, onDelete, wasPublished } = useExamEditing();
    const handleWithdraw = () => void editor.setPublished(false);
    const handleEdit = () => editor.setDraft({ ...editor.draft, title: '' });
    return (
      <>
        <h1>{editor.draft.title || 'ไม่มีชื่อ'}</h1>
        <p>ช่องชื่อ: {errorOf('title')}</p>
        <button type="button" onClick={handleEdit}>
          แก้
        </button>
        <button type="button" onClick={editor.save}>
          บันทึก
        </button>
        <p>{wasPublished ? 'เคยเผยแพร่' : 'ไม่รู้ว่าเคยเผยแพร่'}</p>
        <button type="button" onClick={handleWithdraw}>
          เลิกเผยแพร่
        </button>
        <button type="button" onClick={onDelete}>
          ลบแล้ว
        </button>
        <Link to="/admin/exams/final/questions/entity">ส่วนย่อย</Link>
      </>
    );
  };
  const renderEditor = (isPublished = true) => {
    const router = createMemoryRouter(
      [
        {
          path: '/admin/exams/:examId',
          element: (
            <ExamEditor
              exam={{
                id: 'final',
                revision: 1,
                isPublished,
                content: {
                  kind: ExamKind.Final,
                  topicId: '',
                  title: 'Final',
                  instruction: '',
                  badge: { name: '' },
                  questions: [
                    {
                      id: 'entity',
                      topicId: '',
                      story: '',
                      prompt: '',
                      exercise: null,
                    },
                  ],
                },
              }}
              topics={[]}
            />
          ),
          children: [
            { index: true, element: <Page /> },
            { path: 'questions/:questionId', element: <Page /> },
          ],
        },
        { path: '/admin', element: <p>รายการเนื้อหา</p> },
      ],
      { initialEntries: ['/admin/exams/final'] },
    );
    render(<RouterProvider router={router} />);
    return router;
  };
  const press = (name: string) =>
    userEvent.click(screen.getByRole('button', { name }));

  describe('normal behavior', () => {
    describe('event', () => {
      it('should keep the draft from one of its pages to another', async () => {
        renderEditor();
        await press('แก้');

        await userEvent.click(screen.getByRole('link', { name: 'ส่วนย่อย' }));

        expect(screen.getByRole('heading').textContent).toBe('ไม่มีชื่อ');
        expect(screen.queryByRole('dialog')).toBeNull();
      });

      it('should lead back one page at a time', async () => {
        renderEditor();
        const back = () => screen.getByRole('link', { name: /^กลับไป/ });
        expect(back().getAttribute('href')).toBe('/admin');

        await userEvent.click(screen.getByRole('link', { name: 'ส่วนย่อย' }));

        expect(back().textContent).toBe('กลับไปแบบทดสอบ');
        expect(back().getAttribute('href')).toBe('/admin/exams/final');
      });

      it('should show the list once the exam is deleted', async () => {
        const router = renderEditor();
        await press('แก้');

        await press('ลบแล้ว');

        expect(await screen.findByText('รายการเนื้อหา')).toBeDefined();
        expect(router.state.historyAction).toBe('REPLACE');
        expect(router.state.location.state).toEqual({
          notice: 'ลบแบบทดสอบ “Final” แล้ว',
        });
      });

      it('should ask before the exam is left with something unsaved', async () => {
        const router = renderEditor();
        await press('แก้');

        await act(() => router.navigate('/admin'));

        expect(screen.getByRole('dialog')).toBeDefined();
      });
    });
  });

  describe('exam is a draft', () => {
    describe('display', () => {
      it('should not claim that it was published', () => {
        renderEditor(false);

        expect(screen.getByText('ไม่รู้ว่าเคยเผยแพร่')).toBeDefined();
      });
    });
  });

  describe('exam is withdrawn', () => {
    describe('event', () => {
      it('should remember that it was published', async () => {
        renderEditor();
        withdrawDocumentSpy.mockResolvedValue({
          id: 'final',
          revision: 2,
          isPublished: false,
          content: {
            kind: ExamKind.Final,
            topicId: '',
            title: 'Withdrawn',
            instruction: '',
            badge: { name: '' },
            questions: [],
          },
        });

        await press('เลิกเผยแพร่');

        expect(withdrawDocumentSpy).toHaveBeenCalledOnce();
        expect(screen.getByText('เคยเผยแพร่')).toBeDefined();
      });
    });
  });

  describe('server names what has to change', () => {
    describe('event', () => {
      it('should say so in the summary and beside the field', async () => {
        saveDocumentSpy.mockRejectedValue(
          new ApiError({
            code: RefusalCode.ContentIncomplete,
            problems: [
              { path: 'title', code: ContentProblemCode.Missing },
              {
                path: 'questions[0].prompt',
                code: ContentProblemCode.Missing,
              },
            ],
          }),
        );
        renderEditor();
        await press('แก้');

        await press('บันทึก');

        expect(
          await screen.findByRole('link', { name: 'กรอกชื่อ' }),
        ).toBeDefined();
        expect(screen.getByText('ช่องชื่อ: กรอกชื่อ')).toBeDefined();
        expect(
          screen
            .getByRole('link', { name: 'คำถามที่ 1: กรอกคำถามหรือคำสั่ง' })
            .getAttribute('href'),
        ).toBe('/admin/exams/final/questions/entity#questions%5B0%5D.prompt');
      });
    });
  });
});
