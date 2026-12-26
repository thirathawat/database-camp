import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { ContentCollection, ResourceStatus } from 'modules/api/constants';
import type {
  Resource,
  UseResourceParams,
} from 'modules/api/hooks/useResource/types';
import type { ContentListProps } from './components/ContentList/types';

describe('<ContentPage />', async () => {
  const fetchDocumentsSpy = vi.fn();
  const useResourceSpy =
    vi.fn<
      (
        params: UseResourceParams<ContentListProps>,
      ) => Resource<ContentListProps>
    >();
  vi.doMock('modules/api/hooks/useResource', () => ({
    default: useResourceSpy,
  }));
  vi.doMock('modules/api/services/fetchDocuments', () => ({
    default: fetchDocumentsSpy,
  }));

  const { default: ContentPage } = await import('.');

  const renderPage = (state?: unknown) =>
    render(
      <MemoryRouter initialEntries={[{ pathname: '/admin', state }]}>
        <ContentPage />
      </MemoryRouter>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show what it loads', async () => {
        useResourceSpy.mockReturnValue({
          status: ResourceStatus.Ready,
          isReloading: false,
          data: { topics: [], lessons: [], exams: [] },
          reload: vi.fn(),
        });
        fetchDocumentsSpy.mockImplementation(
          ({ collection }: { collection: ContentCollection }) =>
            Promise.resolve([collection]),
        );
        renderPage();
        const { signal } = new AbortController();

        const loaded = await useResourceSpy.mock.calls[0]?.[0].load(signal);

        expect(screen.getByText('ยังไม่มีหัวข้อ')).toBeDefined();
        expect(loaded).toEqual({
          topics: ['topics'],
          lessons: ['lessons'],
          exams: ['exams'],
        });
        expect(fetchDocumentsSpy).toHaveBeenCalledWith({
          collection: ContentCollection.Topics,
          signal,
        });
      });
    });
  });

  describe('a change led here', () => {
    describe('display', () => {
      it('should say what was changed, also before the rest is there', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.Loading });

        renderPage({ notice: 'เพิ่มหัวข้อ “Design” แล้ว' });

        expect(screen.getByText('เพิ่มหัวข้อ “Design” แล้ว')).toBeDefined();
      });
    });
  });

  describe('content is not there', () => {
    describe('display', () => {
      it('should say so below the title', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.NotFound });

        renderPage();

        expect(screen.getByRole('heading').textContent).toBe('จัดการเนื้อหา');
        expect(screen.getByText('โหลดรายการเนื้อหาไม่สำเร็จ')).toBeDefined();
      });
    });
  });
});
