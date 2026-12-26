import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import type { TopicUse } from 'modules/admin/types';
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
  const noUse = {
    lessonCount: 0,
    examCount: 0,
    hasPublishedExam: false,
    hasDraftExam: false,
  };
  const renderForm = (use: TopicUse = noUse) => {
    const router = createMemoryRouter(
      [
        {
          path: '/admin/topics/design',
          element: <TopicForm topic={topic} use={use} />,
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

  describe('topic is in use', () => {
    describe('display', () => {
      it.each([
        [{ lessonCount: 2 }, 'บทเรียน 2 บท'],
        [{ examCount: 1 }, 'แบบทดสอบ 1 ชุด'],
        [{ lessonCount: 2, examCount: 1 }, 'บทเรียน 2 บทและแบบทดสอบ 1 ชุด'],
      ])('should say by what and not offer to delete it', (use, users) => {
        renderForm({ ...noUse, ...use });

        expect(
          screen.getByText(
            `ลบไม่ได้ เพราะมี${users}ใช้หัวข้อนี้อยู่ รวมแบบร่าง ย้ายหรือลบก่อน แล้วโหลดหน้านี้ใหม่`,
          ),
        ).toBeDefined();
        expect(screen.queryByRole('button', { name: 'ลบหัวข้อ' })).toBeNull();
      });

      it('should say that it has to stay once its exam is published', () => {
        renderForm({
          ...noUse,
          lessonCount: 2,
          examCount: 1,
          hasPublishedExam: true,
        });

        expect(
          screen.getByText(
            'ลบไม่ได้ เพราะแบบทดสอบท้ายหัวข้อนี้เผยแพร่แล้ว จึงย้ายไปหัวข้ออื่นหรือลบไม่ได้อีก',
          ),
        ).toBeDefined();
        expect(screen.queryByText(/ย้ายหรือลบก่อน/)).toBeNull();
        expect(screen.queryByRole('button', { name: 'ลบหัวข้อ' })).toBeNull();
      });

      it('should warn before anything else goes that a draft exam may have to stay', () => {
        renderForm({
          ...noUse,
          lessonCount: 2,
          examCount: 1,
          hasDraftExam: true,
        });

        expect(
          screen.getByText(
            'ลบไม่ได้ เพราะมีบทเรียน 2 บทและแบบทดสอบ 1 ชุดใช้หัวข้อนี้อยู่ รวมแบบร่าง ถ้าแบบทดสอบท้ายหัวข้อนี้เคยเผยแพร่ จะย้ายหรือลบแบบทดสอบและหัวข้อนี้ไม่ได้อีก ถ้าไม่เคย ย้ายหรือลบทั้งหมดก่อน แล้วโหลดหน้านี้ใหม่',
          ),
        ).toBeDefined();
      });
    });
  });

  describe('what uses the topic is not known', () => {
    describe('event', () => {
      it('should say when it can be deleted and leave the rest to the server', async () => {
        deleteDocumentSpy.mockRejectedValue(
          new ApiError({ code: RefusalCode.TopicInUse }),
        );
        render(
          <RouterProvider
            router={createMemoryRouter([
              { path: '/', element: <TopicForm topic={topic} /> },
            ])}
          />,
        );
        expect(
          screen.getByText('ลบได้เมื่อไม่มีบทเรียนหรือแบบทดสอบใช้หัวข้อนี้ ลบแล้วกู้คืนไม่ได้'),
        ).toBeDefined();

        await userEvent.click(screen.getByRole('button', { name: 'ลบหัวข้อ' }));
        await userEvent.click(
          screen.getByRole('button', { name: 'ลบหัวข้อนี้ถาวร' }),
        );

        expect((await screen.findByRole('alert')).textContent).toMatch(
          /^ลบหัวข้อนี้ไม่ได้/,
        );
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
