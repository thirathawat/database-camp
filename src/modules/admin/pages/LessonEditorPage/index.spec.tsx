import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { LocalProblemCode, ResourceStatus } from 'modules/api/constants';
import type {
  Resource,
  UseResourceParams,
} from 'modules/api/hooks/useResource/types';
import type { LessonEditorProps } from './components/LessonEditor/types';

describe('<LessonEditorPage />', async () => {
  const fetchDocumentSpy = vi.fn();
  const fetchDocumentsSpy = vi.fn();
  const useResourceSpy =
    vi.fn<
      (
        params: UseResourceParams<LessonEditorProps>,
      ) => Resource<LessonEditorProps>
    >();
  vi.doMock('modules/api/hooks/useResource', () => ({
    default: useResourceSpy,
  }));
  vi.doMock('modules/api/services/fetchDocument', () => ({
    default: fetchDocumentSpy,
  }));
  vi.doMock('modules/api/services/fetchDocuments', () => ({
    default: fetchDocumentsSpy,
  }));
  vi.doMock('common/components/LoadingStatus', () => ({
    default: () => <p>กำลังโหลด</p>,
  }));
  vi.doMock('./components/LessonEditor', () => ({
    default: ({ lesson }: LessonEditorProps) => <p>แก้ {lesson.id}</p>,
  }));

  const { default: LessonEditorPage } = await import('.');

  const lesson = {
    id: 'keys',
    revision: 1,
    isPublished: false,
    content: {
      topicId: 'design',
      title: 'Keys',
      text: '',
      videoUrl: '',
      position: 1,
      activities: [],
    },
  };
  const renderPage = () =>
    render(
      <MemoryRouter initialEntries={['/admin/lessons/keys']}>
        <Routes>
          <Route
            path="/admin/lessons/:lessonId"
            element={<LessonEditorPage />}
          />
        </Routes>
      </MemoryRouter>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should load the lesson of the address with what is around it', async () => {
        useResourceSpy.mockReturnValue({
          status: ResourceStatus.Ready,
          isReloading: false,
          data: { lesson, topics: [], otherLessons: [] },
          reload: vi.fn(),
        });
        fetchDocumentSpy.mockResolvedValue(lesson);
        fetchDocumentsSpy.mockResolvedValue([lesson, { id: 'tables' }]);
        renderPage();
        const { signal } = new AbortController();

        const loaded = await useResourceSpy.mock.calls[0]?.[0].load(signal);

        expect(screen.getByText('แก้ keys')).toBeDefined();
        expect(useResourceSpy.mock.calls[0]?.[0].key).toBe('keys');
        expect(fetchDocumentSpy).toHaveBeenCalledExactlyOnceWith({
          collection: 'lessons',
          documentId: 'keys',
          signal,
        });
        expect(loaded?.lesson).toBe(lesson);
        expect(loaded?.otherLessons).toEqual([{ id: 'tables' }]);
      });
    });
  });

  describe('lesson is loading', () => {
    describe('display', () => {
      it('should leave the title to the lesson', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.Loading });

        renderPage();

        expect(screen.getByText('กำลังโหลด')).toBeDefined();
        expect(screen.queryByRole('heading')).toBeNull();
      });
    });
  });

  describe('lesson is not there', () => {
    describe('display', () => {
      it('should say so in the title', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.NotFound });

        renderPage();

        expect(screen.getByRole('heading').textContent).toBe('ไม่มีบทเรียนนี้แล้ว');
        expect(
          screen
            .getByRole('link', { name: 'กลับไปจัดการเนื้อหา' })
            .getAttribute('href'),
        ).toBe('/admin');
      });
    });
  });

  describe('loading failed', () => {
    describe('display', () => {
      it('should say so below a title', () => {
        useResourceSpy.mockReturnValue({
          status: ResourceStatus.Failed,
          problem: { code: LocalProblemCode.NoReply },
          reload: vi.fn(),
          isReloading: false,
        });

        renderPage();

        expect(screen.getByRole('heading').textContent).toBe('แก้ไขบทเรียน');
        expect(screen.getByRole('alert').textContent).toContain(
          'โหลดบทเรียนไม่สำเร็จ',
        );
      });
    });
  });
});
