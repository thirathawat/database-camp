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

describe('<ContentPage />', async () => {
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

  const { default: ContentPage } = await import('.');

  const renderPage = (state?: unknown) =>
    render(
      <MemoryRouter initialEntries={[{ pathname: '/admin', state }]}>
        <ContentPage />
      </MemoryRouter>,
    );
  const topic = (title: string, position: number, summary = '') => ({
    id: title,
    revision: 1,
    isPublished: false,
    content: { title, summary, position },
  });
  const stubReady = (data: Topics) =>
    useResourceSpy.mockReturnValue({
      status: ResourceStatus.Ready,
      isReloading: false,
      data,
      reload: reloadSpy,
    });
  const headings = () =>
    screen.getAllByRole('heading').map((heading) => heading.textContent);

  describe('normal behavior', () => {
    describe('display', () => {
      it('should list the topics in the order of learners', () => {
        stubReady([topic('Keys', 2), topic('Design', 1, 'From needs')]);

        renderPage();

        expect(headings()).toEqual(['จัดการเนื้อหา', 'Design', 'Keys']);
        expect(screen.getAllByRole('listitem')).toHaveLength(2);
        expect(screen.getByText('From needs')).toBeDefined();
        expect(
          screen.getByRole('link', { name: 'เพิ่มหัวข้อ' }).getAttribute('href'),
        ).toBe('/admin/topics/new');
      });

      it('should load the topics', async () => {
        stubReady([]);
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

  describe('a change led here', () => {
    describe('display', () => {
      it('should say what was changed', () => {
        stubReady([topic('Design', 1)]);

        renderPage({ notice: 'เพิ่มหัวข้อ “Design” แล้ว' });

        expect(screen.getByRole('status').textContent).toBe(
          'เพิ่มหัวข้อ “Design” แล้ว',
        );
      });
    });
  });

  describe('there is no topic', () => {
    describe('display', () => {
      it('should say so', () => {
        stubReady([]);

        renderPage();

        expect(screen.getByText('ยังไม่มีหัวข้อ')).toBeDefined();
        expect(screen.getByRole('link', { name: 'เพิ่มหัวข้อ' })).toBeDefined();
        expect(screen.queryByRole('list')).toBeNull();
      });
    });
  });

  describe('topics are loading', () => {
    describe('display', () => {
      it('should keep the title above the loading status', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.Loading });

        renderPage();

        expect(headings()).toEqual(['จัดการเนื้อหา']);
        expect(screen.getByText('กำลังโหลด')).toBeDefined();
      });
    });
  });

  describe('server does not find the topics', () => {
    describe('display', () => {
      it('should say that they could not be loaded', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.NotFound });

        renderPage();

        expect(screen.getByText('โหลดรายการหัวข้อไม่สำเร็จ')).toBeDefined();
        expect(screen.queryByRole('list')).toBeNull();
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
