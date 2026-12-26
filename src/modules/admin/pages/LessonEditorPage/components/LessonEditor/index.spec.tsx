import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, Link, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { ContentProblemCode, RefusalCode } from 'modules/api/constants';

describe('<LessonEditor />', async () => {
  const saveDocumentSpy = vi.fn();
  vi.doMock('modules/api/services/saveDocument', () => ({
    default: saveDocumentSpy,
  }));

  const { default: ApiError } = await import('modules/api/utils/ApiError');
  const { default: useLessonEditing } =
    await import('modules/admin/hooks/useLessonEditing');
  const { default: LessonEditor } = await import('.');

  const Page = () => {
    const { editor, errorOf } = useLessonEditing();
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
        <Link to="/admin/lessons/keys/part">ส่วนย่อย</Link>
      </>
    );
  };
  const renderEditor = () => {
    const router = createMemoryRouter(
      [
        {
          path: '/admin/lessons/:lessonId',
          element: (
            <LessonEditor
              lesson={{
                id: 'keys',
                revision: 1,
                isPublished: true,
                content: {
                  topicId: 'design',
                  title: 'Keys',
                  text: '',
                  videoUrl: '',
                  position: 1,
                  activities: [],
                },
              }}
              topics={[]}
              otherLessons={[]}
            />
          ),
          children: [
            { index: true, element: <Page /> },
            { path: 'part', element: <Page /> },
          ],
        },
        { path: '/admin', element: <p>รายการเนื้อหา</p> },
      ],
      { initialEntries: ['/admin/lessons/keys'] },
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

      it('should ask before the lesson is left with something unsaved', async () => {
        const router = renderEditor();
        await press('แก้');

        await act(() => router.navigate('/admin'));

        expect(screen.getByRole('dialog')).toBeDefined();
      });
    });
  });

  describe('server names what has to change', () => {
    describe('event', () => {
      it('should say so in the summary and beside the field', async () => {
        saveDocumentSpy.mockRejectedValue(
          new ApiError({
            code: RefusalCode.ContentIncomplete,
            problems: [{ path: 'title', code: ContentProblemCode.Missing }],
          }),
        );
        renderEditor();
        await press('แก้');

        await press('บันทึก');

        expect(
          await screen.findByRole('link', { name: 'กรอกชื่อ' }),
        ).toBeDefined();
        expect(screen.getByText('ช่องชื่อ: กรอกชื่อ')).toBeDefined();
      });
    });
  });
});
