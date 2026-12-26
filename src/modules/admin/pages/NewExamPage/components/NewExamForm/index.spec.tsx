import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import {
  ContentCollection,
  ExamKind,
  LocalProblemCode,
  RefusalCode,
} from 'modules/api/constants';

describe('<NewExamForm />', async () => {
  const createDocumentSpy = vi.fn();
  const fetchDocumentsSpy = vi.fn();
  vi.doMock('modules/api/services/createDocument', () => ({
    default: createDocumentSpy,
  }));
  vi.doMock('modules/api/services/fetchDocuments', () => ({
    default: fetchDocumentsSpy,
  }));

  const { default: ApiError } = await import('modules/api/utils/ApiError');
  const { default: NewExamForm } = await import('.');

  const design = {
    id: 'design',
    revision: 1,
    isPublished: false,
    content: { title: 'Design', summary: '', position: 1 },
  };
  const content = {
    kind: ExamKind.Topic,
    topicId: 'design',
    title: 'Design exam',
    instruction: '',
    badge: { name: '' },
    questions: [],
  };
  const created = { id: 'created', revision: 1, isPublished: false, content };
  const renderForm = (topics = [design]) => {
    const router = createMemoryRouter(
      [
        {
          path: '/admin/exams/new',
          element: <NewExamForm topics={topics} exams={[]} />,
        },
        { path: '/admin/exams/:examId', element: <p>แก้แบบทดสอบ</p> },
      ],
      { initialEntries: ['/admin/exams/new'] },
    );
    render(<RouterProvider router={router} />);
    return router;
  };
  const kind = () =>
    screen.getByRole<HTMLSelectElement>('combobox', {
      name: 'ชนิดของแบบทดสอบ',
    });
  const topic = () =>
    screen.getByRole<HTMLSelectElement>('combobox', { name: 'หัวข้อ' });
  const title = () =>
    screen.getByRole<HTMLInputElement>('textbox', { name: 'ชื่อแบบทดสอบ' });
  const fill = async () => {
    await userEvent.selectOptions(kind(), ExamKind.Topic);
    await userEvent.selectOptions(topic(), 'Design');
    await userEvent.type(title(), 'Design exam');
  };
  const create = (name = 'สร้างแบบร่าง') =>
    userEvent.click(screen.getByRole('button', { name }));

  describe('normal behavior', () => {
    describe('display', () => {
      it('should say what holds for the kind before it is chosen', () => {
        renderForm();

        expect(kind().selectedOptions[0]?.textContent).toBe('เลือกชนิด');
        expect(
          screen.getByText(/^เปลี่ยนชนิดภายหลังไม่ได้ .*อย่างละหนึ่งชุด/),
        ).toBeDefined();
      });
    });

    describe('event', () => {
      it('should create a draft of the topic and open it', async () => {
        createDocumentSpy.mockResolvedValue(created);
        const router = renderForm();
        await fill();

        await create();

        expect(await screen.findByText('แก้แบบทดสอบ')).toBeDefined();
        expect(createDocumentSpy).toHaveBeenCalledExactlyOnceWith({
          collection: ContentCollection.Exams,
          content,
        });
        expect(router.state.location.pathname).toBe('/admin/exams/created');
        expect(router.state.historyAction).toBe('REPLACE');
      });

      it('should ask for a topic only for a topic exam, and send none otherwise', async () => {
        createDocumentSpy.mockResolvedValue(created);
        renderForm();
        await fill();

        await userEvent.selectOptions(kind(), ExamKind.Final);
        expect(screen.queryByRole('combobox', { name: 'หัวข้อ' })).toBeNull();
        await create();

        expect(createDocumentSpy).toHaveBeenCalledExactlyOnceWith({
          collection: ContentCollection.Exams,
          content: { ...content, kind: ExamKind.Final, topicId: '' },
        });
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

        expect(kind().disabled).toBe(true);
        expect(topic().disabled).toBe(true);
        expect(title().readOnly).toBe(true);
      });
    });
  });

  describe('something is missing', () => {
    describe('event', () => {
      it('should say so, go to the first and send nothing', async () => {
        renderForm();

        await create();

        expect(screen.getByText('เลือกชนิดของแบบทดสอบ')).toBeDefined();
        expect(screen.getByText('กรอกชื่อแบบทดสอบ')).toBeDefined();
        expect(document.activeElement).toBe(kind());
        expect(createDocumentSpy).not.toHaveBeenCalled();
      });

      it('should ask for the topic of a topic exam', async () => {
        renderForm();
        await userEvent.selectOptions(kind(), ExamKind.Topic);
        await userEvent.type(title(), 'Design exam');

        await create();

        expect(document.activeElement).toBe(topic());
        expect(topic().getAttribute('aria-invalid')).toBe('true');
        expect(createDocumentSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('there is no topic', () => {
    describe('event', () => {
      it('should lead to adding one before a topic exam', async () => {
        renderForm([]);

        await userEvent.selectOptions(kind(), ExamKind.Topic);

        expect(
          screen.getByRole('link', { name: 'เพิ่มหัวข้อ' }).getAttribute('href'),
        ).toBe('/admin/topics/new');
        expect(screen.queryByRole('button')).toBeNull();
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
        createDocumentSpy.mockResolvedValue(created);

        await create('ลองอีกครั้ง');

        expect(await screen.findByText('แก้แบบทดสอบ')).toBeDefined();
      });
    });
  });

  describe('server refuses the exam', () => {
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
        expect(title().value).toBe('Design exam');
      });
    });
  });

  describe('page is left before the exam is created', () => {
    describe('event', () => {
      it('should ask when something would be lost', async () => {
        const router = renderForm();
        await userEvent.type(title(), 'A');

        await act(() => router.navigate('/admin/exams/a'));

        expect(
          screen.getByRole('dialog', { name: 'ออกโดยไม่บันทึกไหม' }),
        ).toBeDefined();
      });

      it('should not ask when only the kind was chosen', async () => {
        const router = renderForm();
        await userEvent.selectOptions(kind(), ExamKind.Final);

        await act(() => router.navigate('/admin/exams/a'));

        expect(screen.getByText('แก้แบบทดสอบ')).toBeDefined();
      });
    });
  });
});
