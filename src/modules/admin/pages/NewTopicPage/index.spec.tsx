import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import {
  ContentCollection,
  LocalProblemCode,
  ResourceStatus,
} from 'modules/api/constants';
import type {
  Resource,
  UseResourceParams,
} from 'modules/api/hooks/useResource/types';
import type { ContentDocuments } from 'modules/api/types';

type Topics = ContentDocuments[ContentCollection.Topics][];

describe('<NewTopicPage />', async () => {
  const reloadSpy = vi.fn();
  const fetchDocumentsSpy = vi.fn();
  const useResourceSpy =
    vi.fn<(params: UseResourceParams<Topics>) => Resource<Topics>>();
  vi.doMock('modules/api/hooks/useResource', () => ({
    default: useResourceSpy,
  }));
  vi.doMock('modules/api/services/fetchDocuments', () => ({
    default: fetchDocumentsSpy,
  }));
  vi.doMock('common/components/LoadingStatus', () => ({
    default: () => <p>กำลังโหลด</p>,
  }));
  vi.doMock('./components/NewTopicForm', () => ({
    default: ({ topics }: { topics: Topics }) => (
      <p>ฟอร์มที่รู้จัก {topics.length} หัวข้อ</p>
    ),
  }));

  const { default: NewTopicPage } = await import('.');

  const renderPage = () => render(<NewTopicPage />, { wrapper: MemoryRouter });
  const stubPositions = (...positions: number[]) =>
    useResourceSpy.mockReturnValue({
      status: ResourceStatus.Ready,
      isReloading: false,
      data: positions.map((position) => ({
        id: `topic-${position}`,
        revision: 1,
        isPublished: false,
        content: { title: 'Keys', summary: '', position },
      })),
      reload: reloadSpy,
    });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should name the page and lead back to the content', () => {
        stubPositions(1);

        renderPage();

        expect(
          screen.getByRole('heading', { level: 1, name: 'เพิ่มหัวข้อ' }),
        ).toBeDefined();
        expect(
          screen
            .getByRole('link', { name: 'กลับไปจัดการเนื้อหา' })
            .getAttribute('href'),
        ).toBe('/admin');
      });

      it('should give the topics to the form', () => {
        stubPositions(4, 7);

        renderPage();

        expect(screen.getByText('ฟอร์มที่รู้จัก 2 หัวข้อ')).toBeDefined();
      });

      it('should load the topics', async () => {
        stubPositions(1);
        renderPage();
        const { signal } = new AbortController();

        await useResourceSpy.mock.calls[0]?.[0].load(signal);

        expect(fetchDocumentsSpy).toHaveBeenCalledExactlyOnceWith({
          collection: ContentCollection.Topics,
          signal,
        });
      });
    });
  });

  describe('topics are loading', () => {
    describe('display', () => {
      it('should show no form yet', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.Loading });

        renderPage();

        expect(screen.getByText('กำลังโหลด')).toBeDefined();
        expect(screen.queryByText(/ฟอร์มที่รู้จัก/)).toBeNull();
      });
    });
  });

  describe('server does not find the topics', () => {
    describe('display', () => {
      it('should say that they could not be loaded', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.NotFound });

        renderPage();

        expect(screen.getByText('โหลดรายการหัวข้อไม่สำเร็จ')).toBeDefined();
      });
    });
  });

  describe.each([
    {
      name: 'loading failed',
      isReloading: false,
      button: 'ลองอีกครั้ง',
      reloads: 1,
    },
    {
      name: 'it is loading again',
      isReloading: true,
      button: 'กำลังลองอีกครั้ง',
      reloads: 0,
    },
  ])('$name', ({ isReloading, button, reloads }) => {
    describe('event', () => {
      it('should say what could not be loaded and offer to try again', async () => {
        useResourceSpy.mockReturnValue({
          status: ResourceStatus.Failed,
          problem: { code: LocalProblemCode.NoReply },
          reload: reloadSpy,
          isReloading,
        });
        renderPage();

        expect(screen.getByRole('alert').textContent).toContain(
          'โหลดรายการหัวข้อไม่สำเร็จ',
        );
        await userEvent.click(screen.getByRole('button', { name: button }));

        expect(reloadSpy).toHaveBeenCalledTimes(reloads);
      });
    });
  });
});
