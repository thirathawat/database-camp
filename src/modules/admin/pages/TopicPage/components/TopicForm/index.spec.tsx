import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import {
  ContentCollection,
  ContentProblemCode,
  RefusalCode,
} from 'modules/api/constants';

describe('<TopicForm />', async () => {
  const saveDocumentSpy = vi.fn();
  const deleteDocumentSpy = vi.fn();
  vi.doMock('modules/api/services/saveDocument', () => ({
    default: saveDocumentSpy,
  }));
  vi.doMock('modules/api/services/deleteDocument', () => ({
    default: deleteDocumentSpy,
  }));

  const { default: ApiError } = await import('modules/api/utils/ApiError');
  const { default: TopicForm } = await import('.');

  const topic = {
    id: 'design',
    revision: 3,
    isPublished: false,
    content: { title: 'Design', summary: 'From needs', position: 2 },
  };
  const renderForm = () => {
    const router = createMemoryRouter(
      [
        {
          path: '/admin/topics/design',
          element: <TopicForm topic={topic} />,
        },
        { path: '/admin', element: <p>รายการเนื้อหา</p> },
      ],
      { initialEntries: ['/admin/topics/design'] },
    );
    render(<RouterProvider router={router} />);
    return router;
  };
  const title = () =>
    screen.getByRole<HTMLInputElement>('textbox', { name: 'ชื่อหัวข้อ' });
  const save = () =>
    userEvent.click(screen.getByRole('button', { name: 'บันทึกหัวข้อ' }));

  describe('normal behavior', () => {
    describe('display', () => {
      it('should say that a change shows at once', () => {
        renderForm();

        expect(
          screen.getByText('ถ้าผู้เรียนเห็นหัวข้อนี้อยู่แล้ว สิ่งที่บันทึกจะแสดงทันที'),
        ).toBeDefined();
      });
    });

    describe('event', () => {
      it('should save what was changed with the rest as it was', async () => {
        const content = { ...topic.content, title: 'Design 2' };
        saveDocumentSpy.mockResolvedValue({ ...topic, revision: 4, content });
        renderForm();
        await userEvent.type(title(), ' 2');

        await save();

        expect(saveDocumentSpy).toHaveBeenCalledExactlyOnceWith({
          collection: ContentCollection.Topics,
          documentId: 'design',
          revision: 3,
          content,
        });
        expect(await screen.findByText('บันทึกหัวข้อแล้ว')).toBeDefined();
      });

      it('should show the list without the topic once it is deleted', async () => {
        const router = renderForm();
        await userEvent.type(title(), ' 2');

        await userEvent.click(screen.getByRole('button', { name: 'ลบหัวข้อ' }));
        await userEvent.click(
          screen.getByRole('button', { name: 'ลบหัวข้อนี้ถาวร' }),
        );

        expect(await screen.findByText('รายการเนื้อหา')).toBeDefined();
        expect(router.state.historyAction).toBe('REPLACE');
        expect(router.state.location.state).toEqual({
          notice: 'ลบหัวข้อ “Design” แล้ว',
        });
      });
    });
  });

  describe('title is missing', () => {
    describe('event', () => {
      it('should say so, go to it and send nothing', async () => {
        renderForm();
        await userEvent.clear(title());

        await save();

        expect(screen.getByText('กรอกชื่อหัวข้อ')).toBeDefined();
        expect(document.activeElement).toBe(title());
        expect(saveDocumentSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('server names what has to change', () => {
    describe('event', () => {
      it('should say so and lead to it', async () => {
        saveDocumentSpy.mockRejectedValue(
          new ApiError({
            code: RefusalCode.ContentIncomplete,
            problems: [{ path: 'title', code: ContentProblemCode.Missing }],
          }),
        );
        renderForm();
        await userEvent.type(title(), ' 2');
        await save();

        await userEvent.click(
          await screen.findByRole('link', { name: 'กรอกชื่อ' }),
        );

        await waitFor(() => expect(document.activeElement).toBe(title()));
      });
    });
  });

  describe('request is on its way', () => {
    describe('event', () => {
      it('should keep the fields as they were sent', async () => {
        saveDocumentSpy.mockReturnValue(new Promise(() => {}));
        renderForm();
        await userEvent.type(title(), ' 2');

        await save();

        expect(title().readOnly).toBe(true);
      });
    });
  });

  describe('something is not saved', () => {
    describe('event', () => {
      it('should ask before the page is left', async () => {
        const router = renderForm();
        await userEvent.type(title(), ' 2');

        await act(() => router.navigate('/admin'));

        expect(
          screen.getByRole('dialog', { name: 'ออกโดยไม่บันทึกไหม' }),
        ).toBeDefined();
      });
    });
  });
});
