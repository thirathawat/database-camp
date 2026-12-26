import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { ResourceStatus } from 'modules/api/constants';
import type { ContentCollection } from 'modules/api/constants';
import type {
  Resource,
  UseResourceParams,
} from 'modules/api/hooks/useResource/types';
import type { NewLessonFormProps } from './components/NewLessonForm/types';

describe('<NewLessonPage />', async () => {
  const fetchDocumentsSpy = vi.fn();
  const useResourceSpy =
    vi.fn<
      (
        params: UseResourceParams<NewLessonFormProps>,
      ) => Resource<NewLessonFormProps>
    >();
  vi.doMock('modules/api/hooks/useResource', () => ({
    default: useResourceSpy,
  }));
  vi.doMock('modules/api/services/fetchDocuments', () => ({
    default: fetchDocumentsSpy,
  }));
  vi.doMock('./components/NewLessonForm', () => ({
    default: ({ topics }: NewLessonFormProps) => (
      <p>ฟอร์มที่รู้จัก {topics.length} หัวข้อ</p>
    ),
  }));

  const { default: NewLessonPage } = await import('.');

  const topic = {
    id: 'design',
    revision: 1,
    isPublished: false,
    content: { title: 'Design', summary: '', position: 1 },
  };
  const renderPage = () => render(<NewLessonPage />, { wrapper: MemoryRouter });
  const stubReady = (topics: NewLessonFormProps['topics']) =>
    useResourceSpy.mockReturnValue({
      status: ResourceStatus.Ready,
      isReloading: false,
      data: { topics, lessons: [] },
      reload: vi.fn(),
    });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should give what it loads to the form', async () => {
        stubReady([topic]);
        fetchDocumentsSpy.mockImplementation(
          ({ collection }: { collection: ContentCollection }) =>
            Promise.resolve([collection]),
        );
        renderPage();
        const { signal } = new AbortController();

        const loaded = await useResourceSpy.mock.calls[0]?.[0].load(signal);

        expect(screen.getByText('ฟอร์มที่รู้จัก 1 หัวข้อ')).toBeDefined();
        expect(loaded).toEqual({ topics: ['topics'], lessons: ['lessons'] });
        expect(
          screen
            .getByRole('link', { name: 'กลับไปจัดการเนื้อหา' })
            .getAttribute('href'),
        ).toBe('/admin');
      });
    });
  });

  describe('there is no topic', () => {
    describe('display', () => {
      it('should lead to adding one first', () => {
        stubReady([]);

        renderPage();

        expect(
          screen.getByRole('link', { name: 'เพิ่มหัวข้อ' }).getAttribute('href'),
        ).toBe('/admin/topics/new');
        expect(screen.queryByText(/ฟอร์ม/)).toBeNull();
      });
    });
  });

  describe('content is not there', () => {
    describe('display', () => {
      it('should say so below the title', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.NotFound });

        renderPage();

        expect(screen.getByRole('heading').textContent).toBe('เพิ่มบทเรียน');
        expect(screen.getByText('โหลดหัวข้อและบทเรียนไม่สำเร็จ')).toBeDefined();
      });
    });
  });
});
