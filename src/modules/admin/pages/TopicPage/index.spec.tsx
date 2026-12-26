import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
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

type Topic = ContentDocuments[ContentCollection.Topics];

describe('<TopicPage />', async () => {
  const reloadSpy = vi.fn();
  const fetchDocumentSpy = vi.fn();
  const useResourceSpy =
    vi.fn<(params: UseResourceParams<Topic>) => Resource<Topic>>();
  vi.doMock('modules/api/hooks/useResource', () => ({
    default: useResourceSpy,
  }));
  vi.doMock('modules/api/services/fetchDocument', () => ({
    default: fetchDocumentSpy,
  }));
  vi.doMock('common/components/LoadingStatus', () => ({
    default: () => <p>กำลังโหลด</p>,
  }));
  vi.doMock('./components/TopicForm', () => ({
    default: ({ topic }: { topic: Topic }) => <p>ฟอร์มของ {topic.id}</p>,
  }));

  const { default: TopicPage } = await import('.');

  const renderPage = () =>
    render(
      <MemoryRouter initialEntries={['/admin/topics/design']}>
        <Routes>
          <Route path="/admin/topics/:topicId" element={<TopicPage />} />
        </Routes>
      </MemoryRouter>,
    );
  const title = () => screen.getByRole('heading', { level: 1 }).textContent;

  describe('normal behavior', () => {
    describe('display', () => {
      it('should load the topic of the address and give it to the form', async () => {
        useResourceSpy.mockReturnValue({
          status: ResourceStatus.Ready,
          isReloading: false,
          data: {
            id: 'design',
            revision: 1,
            isPublished: false,
            content: { title: 'Keys', summary: '', position: 1 },
          },
          reload: reloadSpy,
        });
        renderPage();
        const { signal } = new AbortController();

        await useResourceSpy.mock.calls[0]?.[0].load(signal);

        expect(title()).toBe('แก้ไขหัวข้อ');
        expect(screen.getByText('ฟอร์มของ design')).toBeDefined();
        expect(useResourceSpy.mock.calls[0]?.[0].key).toBe('design');
        expect(fetchDocumentSpy).toHaveBeenCalledExactlyOnceWith({
          collection: ContentCollection.Topics,
          documentId: 'design',
          signal,
        });
        expect(
          screen
            .getByRole('link', { name: 'กลับไปจัดการเนื้อหา' })
            .getAttribute('href'),
        ).toBe('/admin');
      });
    });
  });

  describe('topic is loading', () => {
    describe('display', () => {
      it('should show no form yet', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.Loading });

        renderPage();

        expect(screen.getByText('กำลังโหลด')).toBeDefined();
        expect(screen.queryByText(/ฟอร์มของ/)).toBeNull();
      });
    });
  });

  describe('topic is not there', () => {
    describe('display', () => {
      it('should say so in the title', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.NotFound });

        renderPage();

        expect(title()).toBe('ไม่มีหัวข้อนี้แล้ว');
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
          'โหลดหัวข้อไม่สำเร็จ',
        );
        await userEvent.click(screen.getByRole('button', { name: button }));

        expect(reloadSpy).toHaveBeenCalledTimes(reloads);
      });
    });
  });
});
