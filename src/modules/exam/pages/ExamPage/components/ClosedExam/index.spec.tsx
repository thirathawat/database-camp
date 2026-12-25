import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ExamKind,
  LocalProblemCode,
  ResourceStatus,
} from 'modules/api/constants';
import type {
  Resource,
  UseResourceParams,
} from 'modules/api/hooks/useResource/types';
import type { AttemptSummary, Exams, ExamSummary } from 'modules/api/types';
import { ExamStage } from 'modules/exam/constants';
import type { ResultRedirectProps } from 'modules/exam/pages/ExamPage/components/ResultRedirect/types';
import type { ExamDraft } from 'modules/exam/types';

describe('<ClosedExam />', async () => {
  const fetchExamsSpy = vi.fn();
  const useResourceSpy =
    vi.fn<(params: UseResourceParams<Exams>) => Resource<Exams>>();
  const ResultRedirectSpy = vi.fn<(props: ResultRedirectProps) => ReactNode>(
    () => null,
  );
  const loadSpy = vi.fn<() => ExamDraft | undefined>();
  vi.doMock('modules/exam/utils/draftStorage', () => ({
    default: { load: loadSpy },
  }));
  vi.doMock('modules/api/hooks/useResource', () => ({
    default: useResourceSpy,
  }));
  vi.doMock('modules/api/services/fetchExams', () => ({
    default: fetchExamsSpy,
  }));
  vi.doMock('modules/exam/pages/ExamPage/components/ResultRedirect', () => ({
    default: ResultRedirectSpy,
  }));
  vi.doMock('common/components/LoadingStatus', () => ({
    default: () => <p>กำลังโหลด</p>,
  }));

  const { default: ClosedExam } = await import('.');

  const summary = (id: string, kind: ExamKind): ExamSummary => ({
    id,
    kind,
    title: id,
    questionCount: 1,
    isOpen: false,
    isPassed: false,
  });
  const attempt = (examId: string, kind: ExamKind): AttemptSummary => ({
    id: `of-${examId}`,
    examId,
    kind,
    title: examId,
    submittedAt: '2026-12-25T03:00:00Z',
    correctCount: 0,
    questionCount: 1,
  });
  const stubReady = (data: Exams) =>
    useResourceSpy.mockReturnValue({
      status: ResourceStatus.Ready,
      data,
      reload: vi.fn(),
      isReloading: false,
    });
  const closed = (
    examId: string,
    wasRefused: boolean,
    shouldFocusTitle?: boolean,
  ) => (
    <ClosedExam
      learnerId="learner-1"
      examId={examId}
      wasRefused={wasRefused}
      shouldFocusTitle={shouldFocusTitle}
    />
  );
  const renderClosed = (examId: string, wasRefused = false) =>
    render(closed(examId, wasRefused), { wrapper: MemoryRouter });
  const title = () => screen.getByRole('heading', { level: 1 });

  beforeEach(() => {
    stubReady({ exams: [], attempts: [] });
    loadSpy.mockReturnValue(undefined);
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should say that it is not open and lead to the exams', () => {
        renderClosed('design-exam');

        expect(title().textContent).toBe('แบบทดสอบนี้ไม่เปิดให้ทำ');
        expect(document.activeElement).toBe(document.body);
        expect(screen.queryByText('ยังไม่ได้นับผล')).toBeNull();
        expect(
          screen
            .getByRole('link', { name: 'ไปที่แบบทดสอบ' })
            .getAttribute('href'),
        ).toBe('/exams');
      });

      it('should load the exams', async () => {
        renderClosed('design-exam');
        const { signal } = new AbortController();

        await useResourceSpy.mock.calls[0]?.[0].load(signal);

        expect(fetchExamsSpy).toHaveBeenCalledExactlyOnceWith({ signal });
      });
    });
  });

  describe('answers were sent', () => {
    describe('display', () => {
      it('should say that nothing was counted, with the focus on it', () => {
        renderClosed('design-exam', true);

        expect(screen.getByText('ยังไม่ได้นับผล')).toBeDefined();
        expect(document.activeElement).toBe(title());
      });
    });
  });

  describe('the page had failed before the exam turned out closed', () => {
    describe('display', () => {
      it('should give the focus to the title once loaded', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.Loading });
        const view = () => closed('design-exam', false, true);
        const { rerender } = render(view(), { wrapper: MemoryRouter });
        stubReady({ exams: [], attempts: [] });

        rerender(view());

        expect(document.activeElement).toBe(title());
        expect(screen.queryByText('ยังไม่ได้นับผล')).toBeNull();
      });
    });
  });

  describe('exams are loaded again after they could not be', () => {
    const failed = (isReloading: boolean) =>
      ({
        status: ResourceStatus.Failed,
        problem: { code: LocalProblemCode.NoReply },
        reload: vi.fn(),
        isReloading,
      }) as const;

    /** Arrives after a first load that failed, with answers refused. */
    const arriveFailed = () => {
      useResourceSpy.mockReturnValue({ status: ResourceStatus.Loading });
      const { rerender } = renderClosed('design-exam', true);
      const show = (resource: Resource<Exams>) => {
        useResourceSpy.mockReturnValue(resource);
        rerender(closed('design-exam', true));
      };
      show(failed(false));
      return show;
    };
    const retryButton = () => screen.getByRole('button', { name: 'ลองอีกครั้ง' });

    describe('display', () => {
      it('should keep the notice and show the button working', () => {
        const show = arriveFailed();
        const heading = title();

        show(failed(true));

        expect(title()).toBe(heading);
        expect(screen.getByText('ยังไม่ได้นับผล')).toBeDefined();
        expect(
          screen.getByRole('button', { name: 'กำลังลองอีกครั้ง' }),
        ).toBeDefined();
        expect(screen.queryByText('กำลังโหลด')).toBeNull();
      });

      it('should move the focus to the title only when it arrives', () => {
        const show = arriveFailed();
        expect(document.activeElement).toBe(title());
        const button = retryButton();
        button.focus();

        show(failed(true));
        show(failed(false));

        expect(document.activeElement).toBe(button);
      });

      it('should keep the focus where the failure was once loaded', async () => {
        const show = arriveFailed();
        const way = screen.getByRole('link', { name: 'ไปที่แบบทดสอบ' });
        retryButton().focus();

        show({
          status: ResourceStatus.Ready,
          data: { exams: [], attempts: [] },
          reload: vi.fn(),
          isReloading: false,
        });

        await vi.waitFor(() =>
          expect(document.activeElement).toBe(way.parentElement),
        );
        expect(way.parentElement?.contains(title())).toBe(false);
      });
    });
  });

  describe('answers that were sent before', () => {
    const sent: ExamDraft = {
      revision: 3,
      place: { stage: ExamStage.Review },
      answers: {},
      attemptId: 'of-design-exam',
    };

    describe('display', () => {
      it('should open their result when they were saved', () => {
        loadSpy.mockReturnValue(sent);
        stubReady({
          exams: [],
          attempts: [
            attempt('keys-exam', ExamKind.Topic),
            attempt('design-exam', ExamKind.Topic),
          ],
        });

        renderClosed('design-exam');

        expect(loadSpy).toHaveBeenCalledWith({
          learnerId: 'learner-1',
          examId: 'design-exam',
        });
        expect(ResultRedirectSpy.mock.calls[0]?.[0]).toEqual({
          learnerId: 'learner-1',
          examId: 'design-exam',
          attemptId: 'of-design-exam',
        });
      });

      it('should not open another result when they were not saved', () => {
        loadSpy.mockReturnValue(sent);
        stubReady({
          exams: [],
          attempts: [attempt('keys-exam', ExamKind.Topic)],
        });

        renderClosed('design-exam');

        expect(ResultRedirectSpy).not.toHaveBeenCalled();
        expect(title()).toBeDefined();
      });
    });
  });

  describe('it is a placement test that was taken', () => {
    describe.each([
      { name: 'the same test', examId: 'placement', takenId: 'placement' },
      { name: 'a replaced test', examId: 'new', takenId: 'old' },
      { name: 'a withdrawn test', examId: 'gone', takenId: 'gone' },
    ])('$name', ({ examId, takenId }) => {
      describe('display', () => {
        it('should open its result', () => {
          stubReady({
            exams:
              examId === 'gone' ? [] : [summary(examId, ExamKind.Placement)],
            attempts: [attempt(takenId, ExamKind.Placement)],
          });

          renderClosed(examId);

          expect(ResultRedirectSpy.mock.calls[0]?.[0]).toEqual({
            learnerId: 'learner-1',
            examId,
            attemptId: `of-${takenId}`,
          });
        });
      });
    });
  });

  describe('it is another exam than the placement test', () => {
    describe('display', () => {
      it('should not open any result', () => {
        stubReady({
          exams: [summary('final', ExamKind.Final)],
          attempts: [
            attempt('final', ExamKind.Final),
            attempt('placement', ExamKind.Placement),
          ],
        });

        renderClosed('final');

        expect(ResultRedirectSpy).not.toHaveBeenCalled();
        expect(title()).toBeDefined();
      });
    });
  });

  describe('exams are loading', () => {
    describe('display', () => {
      it('should wait before saying anything', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.Loading });

        renderClosed('placement');

        expect(screen.getByText('กำลังโหลด')).toBeDefined();
        expect(screen.queryByRole('heading')).toBeNull();
      });
    });
  });

  describe('exams could not be loaded', () => {
    describe('event', () => {
      it('should say so and try again, without opening any result', async () => {
        const reloadSpy = vi.fn();
        useResourceSpy.mockReturnValue({
          status: ResourceStatus.Failed,
          problem: { code: LocalProblemCode.NoReply },
          reload: reloadSpy,
          isReloading: false,
        });
        renderClosed('placement', true);

        await userEvent.click(screen.getByRole('button', { name: 'ลองอีกครั้ง' }));

        expect(reloadSpy).toHaveBeenCalledOnce();
        expect(screen.getByRole('alert').textContent).toContain(
          'โหลดผลที่เคยส่งไม่สำเร็จ',
        );
        expect(title().textContent).toBe('แบบทดสอบนี้ไม่เปิดให้ทำ');
        expect(screen.getByText('ยังไม่ได้นับผล')).toBeDefined();
        expect(ResultRedirectSpy).not.toHaveBeenCalled();
      });
    });
  });
});
