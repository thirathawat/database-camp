import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  LocalProblemCode,
  RefusalCode,
  ResourceStatus,
  Role,
  SessionStatus,
} from 'modules/api/constants';
import type {
  Resource,
  UseResourceParams,
} from 'modules/api/hooks/useResource/types';
import type { Exam, Session } from 'modules/api/types';
import type { ClosedExamProps } from './components/ClosedExam/types';
import type { ExamSheetProps } from './components/ExamSheet/types';
import type { SavedResultGateProps } from './components/SavedResultGate/types';
import styles from './styles.module.css';

describe('<ExamPage />', async () => {
  const reloadSpy = vi.fn();
  const fetchExamSpy = vi.fn();
  const useSessionContextSpy = vi.fn<() => Session>();
  const useResourceSpy =
    vi.fn<(params: UseResourceParams<Exam>) => Resource<Exam>>();
  const ExamSheetSpy = vi.fn<(props: ExamSheetProps) => ReactNode>(() => (
    <p>กระดาษ</p>
  ));
  const ClosedExamSpy = vi.fn<(props: ClosedExamProps) => ReactNode>(
    () => null,
  );
  const GateSpy = vi.fn<(props: SavedResultGateProps) => ReactNode>(
    ({ children }) => <div data-testid="gate">{children}</div>,
  );

  vi.doMock('modules/api/contexts/SessionContext', () => ({
    useSessionContext: useSessionContextSpy,
  }));
  vi.doMock('modules/api/hooks/useResource', () => ({
    default: useResourceSpy,
  }));
  vi.doMock('modules/api/services/fetchExam', () => ({
    default: fetchExamSpy,
  }));
  vi.doMock('./components/ExamSheet', () => ({ default: ExamSheetSpy }));
  vi.doMock('./components/ClosedExam', () => ({ default: ClosedExamSpy }));
  vi.doMock('./components/SavedResultGate', () => ({ default: GateSpy }));
  vi.doMock('common/components/LoadingStatus', () => ({
    default: () => <p>กำลังโหลด</p>,
  }));

  const { default: ExamPage } = await import('.');

  const exam = { id: 'design-exam', title: 'Design exam' } as Exam;
  const owner = { learnerId: 'learner-1', examId: 'design-exam' };
  const signedIn: Session = {
    status: SessionStatus.SignedIn,
    account: {
      id: 'learner-1',
      name: 'Mint',
      email: 'mint@example.com',
      role: Role.Learner,
      points: 0,
    },
  };
  const renderPage = () => {
    const router = createMemoryRouter(
      [{ path: '/exams/:examId', element: <ExamPage /> }],
      { initialEntries: ['/exams/design-exam'] },
    );
    return { ...render(<RouterProvider router={router} />), router };
  };
  const failed = (code: RefusalCode | LocalProblemCode) =>
    ({
      status: ResourceStatus.Failed,
      problem: { code },
      reload: reloadSpy,
      isReloading: false,
    }) as const;
  /** Shows a page that failed, and retries it with what that ends in. */
  const retryFailedPage = async (outcome: Resource<Exam>) => {
    useResourceSpy.mockReturnValue(failed(LocalProblemCode.NoReply));
    const view = renderPage();
    useResourceSpy.mockReturnValue(outcome);
    await userEvent.click(screen.getByRole('button', { name: 'ลองอีกครั้ง' }));
    return view;
  };
  const title = () => screen.getByRole('heading', { level: 1 }).textContent;
  const ready = (reloadCode?: RefusalCode | LocalProblemCode) =>
    ({
      status: ResourceStatus.Ready,
      isReloading: false,
      data: exam,
      reload: reloadSpy,
      reloadProblem: reloadCode && { code: reloadCode },
    }) as const;
  const stubReady = (reloadCode?: RefusalCode | LocalProblemCode) =>
    useResourceSpy.mockReturnValue(ready(reloadCode));

  beforeEach(() => {
    useSessionContextSpy.mockReturnValue(signedIn);
    stubReady();
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should give the exam of the address to the learner', () => {
        renderPage();

        expect(screen.getByTestId('gate').textContent).toBe('กระดาษ');
        expect(GateSpy.mock.calls[0]?.[0]).toMatchObject(owner);
        expect(ExamSheetSpy.mock.calls[0]?.[0]).toEqual({
          exam,
          learnerId: 'learner-1',
          isReloadFailed: false,
          isReloading: false,
          shouldFocusTitle: false,
          onReload: expect.any(Function),
        });
        expect(ClosedExamSpy).not.toHaveBeenCalled();
      });

      it('should load the exam of the address', async () => {
        renderPage();
        const { signal } = new AbortController();

        await useResourceSpy.mock.calls[0]?.[0].load(signal);

        expect(useResourceSpy.mock.calls[0]?.[0].key).toBe('design-exam');
        expect(fetchExamSpy).toHaveBeenCalledExactlyOnceWith({
          examId: 'design-exam',
          signal,
        });
      });
    });
  });

  describe('the exam is loading again', () => {
    describe('display', () => {
      it('should tell the exam', () => {
        useResourceSpy.mockReturnValue({
          status: ResourceStatus.Ready,
          data: exam,
          reload: reloadSpy,
          isReloading: true,
        });

        renderPage();

        expect(ExamSheetSpy.mock.calls[0]?.[0].isReloading).toBe(true);
      });
    });
  });

  describe('the exam asks for the changed questions', () => {
    describe('event', () => {
      it('should load the exam again', () => {
        renderPage();

        act(() => ExamSheetSpy.mock.lastCall?.[0].onReload());

        expect(reloadSpy).toHaveBeenCalledOnce();
        // The title was not in place of a failure.
        expect(ExamSheetSpy.mock.lastCall?.[0].shouldFocusTitle).toBe(false);
      });
    });
  });

  describe('changed questions could not be loaded', () => {
    describe('display', () => {
      it('should tell the exam', () => {
        stubReady(LocalProblemCode.NoReply);

        renderPage();

        expect(ExamSheetSpy.mock.calls[0]?.[0].isReloadFailed).toBe(true);
      });
    });
  });

  describe('the exam closed before the new questions came', () => {
    describe('event', () => {
      it('should say that nothing was counted', () => {
        renderPage();
        expect(screen.getByText('กระดาษ')).toBeDefined();
        stubReady(RefusalCode.ExamClosed);

        act(() => ExamSheetSpy.mock.lastCall?.[0].onReload());

        expect(ClosedExamSpy.mock.lastCall?.[0]).toEqual({
          ...owner,
          wasRefused: true,
          shouldFocusTitle: false,
        });
        expect(screen.queryByText('กระดาษ')).toBeNull();
      });
    });
  });

  describe('exam is closed', () => {
    describe('display', () => {
      it('should keep the width of the exam page', () => {
        useResourceSpy.mockReturnValue(failed(RefusalCode.ExamClosed));
        ClosedExamSpy.mockReturnValueOnce(<p>ปิดแล้ว</p>);

        renderPage();

        expect(screen.getByText('ปิดแล้ว').parentElement?.classList).toContain(
          styles.page,
        );
      });

      it('should say so', () => {
        useResourceSpy.mockReturnValue(failed(RefusalCode.ExamClosed));

        renderPage();

        expect(ClosedExamSpy.mock.calls[0]?.[0]).toEqual({
          ...owner,
          wasRefused: false,
          shouldFocusTitle: false,
        });
      });
    });
  });

  describe('exam does not exist', () => {
    describe('display', () => {
      it('should say so and lead to the exams', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.NotFound });

        renderPage();

        expect(title()).toBe('ไม่มีแบบทดสอบนี้');
        expect(document.activeElement).toBe(document.body);
        expect(screen.queryByText('ยังไม่ได้นับผล')).toBeNull();
        expect(
          screen
            .getByRole('link', { name: 'ไปที่แบบทดสอบ' })
            .getAttribute('href'),
        ).toBe('/exams');
      });
    });
  });

  describe('the exam is gone when the changed questions are loaded', () => {
    describe('event', () => {
      it('should say that nothing was counted, under a focused title', () => {
        renderPage();
        useResourceSpy.mockReturnValue({ status: ResourceStatus.NotFound });

        act(() => ExamSheetSpy.mock.lastCall?.[0].onReload());

        expect(document.activeElement).toBe(
          screen.getByRole('heading', { level: 1 }),
        );
        expect(title()).toBe('ไม่มีแบบทดสอบนี้');
        expect(screen.getByText('ยังไม่ได้นับผล')).toBeDefined();
      });
    });
  });

  describe('a failed page is retried and there is no such exam', () => {
    describe('event', () => {
      it('should focus the title and say nothing about answers', async () => {
        await retryFailedPage({ status: ResourceStatus.NotFound });

        expect(document.activeElement).toBe(
          screen.getByRole('heading', { level: 1 }),
        );
        expect(screen.queryByText('ยังไม่ได้นับผล')).toBeNull();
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
          ...failed(LocalProblemCode.NoReply),
          isReloading,
        });
        renderPage();

        expect(title()).toBe('แบบทดสอบ');
        expect(screen.getByRole('alert').textContent).toContain(
          'โหลดแบบทดสอบไม่สำเร็จ',
        );
        await userEvent.click(screen.getByRole('button', { name: button }));

        expect(reloadSpy).toHaveBeenCalledTimes(reloads);
      });
    });
  });

  describe('a failed page is retried and the exam comes', () => {
    describe('event', () => {
      it('should have the title take the focus', async () => {
        await retryFailedPage(ready());

        expect(ExamSheetSpy.mock.lastCall?.[0].shouldFocusTitle).toBe(true);
      });
    });
  });

  describe('a failed page is retried and the exam turns out closed', () => {
    describe('event', () => {
      it('should have the title take the focus', async () => {
        await retryFailedPage(failed(RefusalCode.ExamClosed));

        expect(reloadSpy).toHaveBeenCalledOnce();
        expect(ClosedExamSpy.mock.lastCall?.[0]).toEqual({
          ...owner,
          wasRefused: false,
          shouldFocusTitle: true,
        });
      });

      it('should start anew at another exam', async () => {
        const { router } = await retryFailedPage(
          failed(RefusalCode.ExamClosed),
        );

        await act(() => router.navigate('/exams/other-exam'));

        expect(ClosedExamSpy.mock.lastCall?.[0]).toMatchObject({
          examId: 'other-exam',
          shouldFocusTitle: false,
        });
      });
    });
  });

  describe('exam is loading', () => {
    describe('display', () => {
      it('should show only that it is loading', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.Loading });

        renderPage();

        expect(screen.getByText('กำลังโหลด')).toBeDefined();
        expect(screen.queryByRole('heading')).toBeNull();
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
});
