import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ExamKind,
  LocalProblemCode,
  ResourceStatus,
  Role,
  SessionStatus,
} from 'modules/api/constants';
import type {
  Resource,
  UseResourceParams,
} from 'modules/api/hooks/useResource/types';
import type { Exams, ExamSummary, Session } from 'modules/api/types';

describe('<ExamsPage />', async () => {
  const reloadSpy = vi.fn();
  const fetchExamsSpy = vi.fn();
  const useSessionContextSpy = vi.fn<() => Session>();
  const useResourceSpy =
    vi.fn<(params: UseResourceParams<Exams>) => Resource<Exams>>();

  vi.doMock('modules/api/contexts/SessionContext', () => ({
    useSessionContext: useSessionContextSpy,
  }));
  vi.doMock('modules/api/hooks/useResource', () => ({
    default: useResourceSpy,
  }));
  vi.doMock('modules/api/services/fetchExams', () => ({
    default: fetchExamsSpy,
  }));
  vi.doMock('common/components/LoadingStatus', () => ({
    default: () => <p>กำลังโหลด</p>,
  }));

  const { default: ExamsPage } = await import('.');

  const exam = (id: string, overrides: Partial<ExamSummary> = {}) => ({
    id,
    kind: ExamKind.Topic,
    title: id,
    questionCount: 1,
    isOpen: true,
    isPassed: false,
    ...overrides,
  });
  const attempt = (id: string) => ({
    id,
    examId: 'design',
    kind: ExamKind.Topic,
    title: 'design',
    submittedAt: '2026-12-25T05:00:00Z',
    correctCount: 1,
    questionCount: 1,
    isPassed: true,
  });
  const exams: Exams = {
    exams: [
      exam('design', { isPassed: true, badgeName: 'Designer' }),
      exam('final', { kind: ExamKind.Final, isOpen: false }),
      exam('keys'),
    ],
    attempts: [attempt('newer'), attempt('older')],
  };
  const stubReady = (data: Exams) =>
    useResourceSpy.mockReturnValue({
      status: ResourceStatus.Ready,
      isReloading: false,
      data,
      reload: reloadSpy,
    });
  const renderPage = () => render(<ExamsPage />, { wrapper: MemoryRouter });
  const headings = () =>
    screen.getAllByRole('heading').map((heading) => heading.textContent);
  const href = (name: string) =>
    screen.getByRole('link', { name }).getAttribute('href');

  beforeEach(() => {
    useSessionContextSpy.mockReturnValue({
      status: SessionStatus.SignedIn,
      account: {
        id: 'learner-1',
        name: 'Mint',
        email: 'mint@example.com',
        role: Role.Learner,
        points: 0,
      },
    });
    stubReady(exams);
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should put the open exams first and the attempts last', () => {
        renderPage();

        expect(headings()).toEqual([
          'แบบทดสอบ',
          'ทำได้ตอนนี้',
          'design',
          'keys',
          'final',
          'เหรียญตรา',
          'ที่เคยส่งแล้ว',
        ]);
        expect(href('ทำอีกครั้ง design')).toBe('/exams/design');
        expect(href('ทำแบบทดสอบ keys')).toBe('/exams/keys');
        expect(
          screen
            .getAllByRole('link', { name: /design.*ตอบถูก/ })
            .map((link) => link.getAttribute('href')),
        ).toEqual(['/attempts/newer', '/attempts/older']);
      });

      it('should tell what the final exam needs and which badges are held', () => {
        renderPage();

        expect(href('keys')).toBe('/exams/keys');
        expect(screen.queryByRole('link', { name: 'design' })).toBeNull();
        expect(screen.getByText('Designer')).toBeDefined();
        expect(href('ดูเหรียญตราทั้งหมดที่โปรไฟล์')).toBe('/learners/learner-1');
      });

      it('should load the exams', async () => {
        renderPage();
        const { signal } = new AbortController();

        await useResourceSpy.mock.calls[0]?.[0].load(signal);

        expect(fetchExamsSpy).toHaveBeenCalledExactlyOnceWith({ signal });
      });
    });
  });

  describe('a passed exam closed again', () => {
    describe('display', () => {
      it('should keep its badge', () => {
        const passed = { kind: ExamKind.Final, isPassed: true };
        stubReady({
          exams: [
            exam('final', { ...passed, isOpen: false, badgeName: 'Architect' }),
          ],
          attempts: [],
        });

        renderPage();

        expect(screen.getByText('Architect')).toBeDefined();
      });
    });
  });

  describe('there is nothing yet', () => {
    describe('display', () => {
      it('should say so in both lists', () => {
        stubReady({ exams: [], attempts: [] });

        renderPage();

        expect(screen.getByText('ยังไม่มีแบบทดสอบที่เปิดให้ทำ')).toBeDefined();
        expect(screen.getByText('ยังไม่เคยส่งแบบทดสอบ')).toBeDefined();
        expect(screen.queryByRole('list')).toBeNull();
      });
    });
  });

  describe('session ended', () => {
    describe('display', () => {
      it('should show nothing while the shell leads to signing in', () => {
        useSessionContextSpy.mockReturnValue({
          status: SessionStatus.SignedOut,
          wasDeliberate: false,
        });

        const { container } = renderPage();

        expect(container.textContent).toBe('');
      });
    });
  });

  describe('exams are loading', () => {
    describe('display', () => {
      it('should keep the title above the loading status', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.Loading });

        renderPage();

        expect(headings()).toEqual(['แบบทดสอบ']);
        expect(screen.getByText('กำลังโหลด')).toBeDefined();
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
          'โหลดรายการแบบทดสอบไม่สำเร็จ',
        );
        await userEvent.click(screen.getByRole('button', { name: button }));

        expect(reloadSpy).toHaveBeenCalledTimes(reloads);
      });
    });
  });

  describe('server does not know the exams', () => {
    describe('display', () => {
      it('should say that they could not be loaded', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.NotFound });

        renderPage();

        expect(screen.getByText('โหลดรายการแบบทดสอบไม่สำเร็จ')).toBeDefined();
      });
    });
  });
});
