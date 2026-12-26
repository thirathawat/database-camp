import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import {
  ContentCollection,
  LocalProblemCode,
  RefusalCode,
} from 'modules/api/constants';
import type { Problem } from 'modules/api/types';

describe('<NewTopicForm />', async () => {
  const createDocumentSpy = vi.fn();
  const fetchDocumentsSpy = vi.fn();
  vi.doMock('modules/api/services/createDocument', () => ({
    default: createDocumentSpy,
  }));
  vi.doMock('modules/api/services/fetchDocuments', () => ({
    default: fetchDocumentsSpy,
  }));

  const { default: ApiError } = await import('modules/api/utils/ApiError');
  const { default: NewTopicForm } = await import('.');

  const topics = [4, 7, 2].map((position) => ({
    id: `topic-${position}`,
    revision: 1,
    isPublished: false,
    content: { title: 'Keys', summary: '', position },
  }));
  const renderForm = (known = topics) => {
    const router = createMemoryRouter(
      [
        {
          path: '/admin/topics/new',
          element: <NewTopicForm topics={known} />,
        },
        { path: '/admin', element: <p>รายการเนื้อหา</p> },
      ],
      { initialEntries: ['/admin/topics/new'] },
    );
    render(<RouterProvider router={router} />);
    return router;
  };
  const title = () =>
    screen.getByRole<HTMLInputElement>('textbox', { name: 'ชื่อหัวข้อ' });
  const create = async (name = 'สร้างหัวข้อ') => {
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name }));
  };
  const fail = async (code: Problem['code']) => {
    createDocumentSpy.mockRejectedValueOnce(new ApiError({ code }));
    renderForm();
    await userEvent.type(title(), 'Design');
    await create();
  };

  describe('normal behavior', () => {
    describe('event', () => {
      it('should create the topic after the last one and show the list', async () => {
        createDocumentSpy.mockResolvedValue({});
        const router = renderForm();
        await userEvent.type(title(), 'Design');

        await create();

        expect(createDocumentSpy).toHaveBeenCalledExactlyOnceWith({
          collection: ContentCollection.Topics,
          content: { title: 'Design', summary: '', position: 8 },
        });
        expect(await screen.findByText('รายการเนื้อหา')).toBeDefined();
        expect(router.state.historyAction).toBe('REPLACE');
        expect(router.state.location.state).toEqual({
          notice:
            'เพิ่มหัวข้อ “Design” แล้ว ผู้เรียนจะเห็นเมื่อมีบทเรียนหรือแบบทดสอบท้ายหัวข้อที่เผยแพร่แล้ว',
        });
      });
    });
  });

  describe('page is left before the topic is created', () => {
    describe('event', () => {
      it('should ask when something would be lost', async () => {
        const router = renderForm();
        await userEvent.type(title(), 'Design');

        await act(() => router.navigate('/admin'));

        expect(
          screen.getByRole('dialog', { name: 'ออกโดยไม่บันทึกไหม' }),
        ).toBeDefined();
      });

      it('should not ask when nothing was entered', async () => {
        const router = renderForm();

        await act(() => router.navigate('/admin'));

        expect(await screen.findByText('รายการเนื้อหา')).toBeDefined();
      });
    });
  });

  describe('title is missing', () => {
    describe('event', () => {
      it('should say so, go to it and send nothing', async () => {
        renderForm();

        await create();

        expect(screen.getByText('กรอกชื่อหัวข้อ')).toBeDefined();
        expect(document.activeElement).toBe(title());
        expect(createDocumentSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('position is not a whole number', () => {
    describe('event', () => {
      it('should say so, go to it and send nothing', async () => {
        renderForm();
        await userEvent.type(title(), 'Design');
        const position = screen.getByRole('textbox', { name: 'ลำดับ' });
        await userEvent.clear(position);

        await create();

        expect(screen.getByText('กรอกลำดับเป็นจำนวนเต็ม เช่น 3')).toBeDefined();
        expect(document.activeElement).toBe(position);
        expect(createDocumentSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('request is on its way', () => {
    describe('event', () => {
      it('should say so and keep the fields as they were sent', async () => {
        createDocumentSpy.mockReturnValue(new Promise(() => {}));
        renderForm();
        await userEvent.type(title(), 'Design');

        await create();

        expect(screen.getByRole('button', { name: 'กำลังสร้าง' })).toBeDefined();
        expect(title().readOnly).toBe(true);
      });
    });
  });

  describe('there is no topic', () => {
    describe('display', () => {
      it('should offer the first place', () => {
        renderForm([]);

        expect(
          screen.getByRole<HTMLInputElement>('textbox', { name: 'ลำดับ' }).value,
        ).toBe('1');
      });
    });
  });

  describe('no reply comes, and the topic is not there', () => {
    describe('event', () => {
      it('should say what trying again does, and keep the topic', async () => {
        fetchDocumentsSpy.mockResolvedValue(topics);

        await fail(LocalProblemCode.NoReply);

        expect((await screen.findByRole('alert')).textContent).toBe(
          'ยืนยันไม่ได้ว่าสร้างหัวข้อนี้แล้วหรือยัง ลองอีกครั้งได้ ระบบจะตรวจก่อนสร้าง',
        );
        expect(title().value).toBe('Design');
      });

      it('should keep the button in view, which the message pushed down', async () => {
        fetchDocumentsSpy.mockResolvedValue(topics);
        createDocumentSpy.mockRejectedValueOnce(
          new ApiError({ code: LocalProblemCode.NoReply }),
        );
        renderForm();
        await userEvent.type(title(), 'Design');
        const button = screen.getByRole('button', { name: 'สร้างหัวข้อ' });
        const scrollSpy = vi.spyOn(button, 'scrollIntoView');

        await create();

        await waitFor(() =>
          expect(scrollSpy).toHaveBeenCalledExactlyOnceWith({
            block: 'nearest',
          }),
        );
      });

      it('should create it when asked again', async () => {
        fetchDocumentsSpy.mockResolvedValue(topics);
        await fail(LocalProblemCode.NoReply);
        await screen.findByRole('alert');
        createDocumentSpy.mockResolvedValue({});

        await create('ลองอีกครั้ง');

        expect(await screen.findByText('รายการเนื้อหา')).toBeDefined();
        expect(createDocumentSpy).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe('server refuses the topic', () => {
    describe('event', () => {
      it.each([
        [RefusalCode.AdminOnly, 'บัญชีนี้ไม่ได้เป็นผู้ดูแลแล้ว'],
        [RefusalCode.TooLarge, 'ข้อความยาวเกินกว่าที่ระบบรับได้'],
        [RefusalCode.BadRequest, 'ระบบไม่รับข้อมูลนี้ สิ่งที่กรอกยังอยู่ในหน้านี้'],
      ])('should explain %s and keep the topic', async (code, message) => {
        await fail(code);

        expect((await screen.findByRole('alert')).textContent).toBe(message);
        expect(title().value).toBe('Design');
        expect(screen.getByRole('button', { name: 'สร้างหัวข้อ' })).toBeDefined();
      });
    });
  });
});
