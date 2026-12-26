import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import {
  ContentCollection,
  LocalProblemCode,
  RefusalCode,
} from 'modules/api/constants';

describe('<NewLessonForm />', async () => {
  const createDocumentSpy = vi.fn();
  const fetchDocumentsSpy = vi.fn();
  vi.doMock('modules/api/services/createDocument', () => ({
    default: createDocumentSpy,
  }));
  vi.doMock('modules/api/services/fetchDocuments', () => ({
    default: fetchDocumentsSpy,
  }));

  const { default: ApiError } = await import('modules/api/utils/ApiError');
  const { default: NewLessonForm } = await import('.');

  const topics = ['Design', 'Keys'].map((title, index) => ({
    id: title,
    revision: 1,
    isPublished: false,
    content: { title, summary: '', position: index },
  }));
  const lesson = (id: string, topicId: string, position: number) => ({
    id,
    revision: 1,
    isPublished: false,
    content: {
      topicId,
      title: 'Tables',
      text: '',
      videoUrl: '',
      position,
      activities: [],
    },
  });
  const content = { ...lesson('', 'Design', 5).content };
  const renderForm = () => {
    const router = createMemoryRouter(
      [
        {
          path: '/admin/lessons/new',
          element: (
            <NewLessonForm
              topics={topics}
              lessons={[lesson('a', 'Design', 4), lesson('b', 'Keys', 9)]}
            />
          ),
        },
        { path: '/admin/lessons/:lessonId', element: <p>แก้บทเรียน</p> },
      ],
      { initialEntries: ['/admin/lessons/new'] },
    );
    render(<RouterProvider router={router} />);
    return router;
  };
  const title = () => screen.getByRole('textbox', { name: 'ชื่อบทเรียน' });
  const topic = () => screen.getByRole('combobox', { name: 'หัวข้อ' });
  const fill = async () => {
    await userEvent.type(title(), 'Tables');
    await userEvent.selectOptions(topic(), 'Design');
  };
  const create = (name = 'สร้างแบบร่าง') =>
    userEvent.click(screen.getByRole('button', { name }));

  describe('normal behavior', () => {
    describe('event', () => {
      it('should create a draft after the last lesson of its topic and open it', async () => {
        createDocumentSpy.mockResolvedValue(lesson('created', 'Design', 5));
        const router = renderForm();
        await fill();

        await create();

        expect(await screen.findByText('แก้บทเรียน')).toBeDefined();
        expect(createDocumentSpy).toHaveBeenCalledExactlyOnceWith({
          collection: ContentCollection.Lessons,
          content,
        });
        expect(router.state.location.pathname).toBe('/admin/lessons/created');
        expect(router.state.historyAction).toBe('REPLACE');
      });
    });
  });

  describe('it is being created', () => {
    describe('display', () => {
      it('should keep the fields as they were sent', async () => {
        createDocumentSpy.mockReturnValue(new Promise(() => {}));
        renderForm();
        await fill();

        await create();

        expect((title() as HTMLInputElement).readOnly).toBe(true);
        expect((topic() as HTMLSelectElement).disabled).toBe(true);
      });
    });
  });

  describe('something is missing', () => {
    describe('event', () => {
      it('should say so, go to the first and send nothing', async () => {
        renderForm();

        await create();

        expect(screen.getByText('กรอกชื่อบทเรียน')).toBeDefined();
        expect(topic().getAttribute('aria-invalid')).toBe('true');
        expect(document.activeElement).toBe(title());
        expect(createDocumentSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('no reply comes', () => {
    describe('event', () => {
      it('should create it when asked again', async () => {
        createDocumentSpy.mockRejectedValueOnce(
          new ApiError({ code: LocalProblemCode.NoReply }),
        );
        fetchDocumentsSpy.mockResolvedValue([]);
        renderForm();
        await fill();
        await create();
        await screen.findByRole('alert');
        createDocumentSpy.mockResolvedValue(lesson('created', 'Design', 5));

        await create('ลองอีกครั้ง');

        expect(await screen.findByText('แก้บทเรียน')).toBeDefined();
      });
    });
  });

  describe('server refuses the lesson', () => {
    describe('event', () => {
      it('should explain it and keep what was entered', async () => {
        createDocumentSpy.mockRejectedValue(
          new ApiError({ code: RefusalCode.TooLarge }),
        );
        renderForm();
        await fill();

        await create();

        expect((await screen.findByRole('alert')).textContent).toBe(
          'ข้อความยาวเกินกว่าที่ระบบรับได้',
        );
        expect((title() as HTMLInputElement).value).toBe('Tables');
      });
    });
  });

  describe('page is left before the lesson is created', () => {
    describe('event', () => {
      it('should ask when something would be lost', async () => {
        const router = renderForm();
        await userEvent.selectOptions(topic(), 'Design');

        await act(() => router.navigate('/admin/lessons/a'));

        expect(
          screen.getByRole('dialog', { name: 'ออกโดยไม่บันทึกไหม' }),
        ).toBeDefined();
      });
    });
  });
});
