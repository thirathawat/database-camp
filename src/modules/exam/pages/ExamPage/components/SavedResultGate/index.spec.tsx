import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LocalProblemCode, ResourceStatus } from 'modules/api/constants';
import type {
  Resource,
  UseResourceParams,
} from 'modules/api/hooks/useResource/types';
import { ExamStage } from 'modules/exam/constants';
import type { ResultRedirectProps } from 'modules/exam/pages/ExamPage/components/ResultRedirect/types';
import type { ExamDraft } from 'modules/exam/types';

describe('<SavedResultGate />', async () => {
  const fetchAttemptSpy = vi.fn();
  const loadSpy = vi.fn<() => ExamDraft | undefined>();
  const useResourceSpy =
    vi.fn<(params: UseResourceParams<object>) => Resource<object>>();
  const ResultRedirectSpy = vi.fn<(props: ResultRedirectProps) => ReactNode>(
    () => null,
  );
  vi.doMock('modules/api/hooks/useResource', () => ({
    default: useResourceSpy,
  }));
  vi.doMock('modules/api/services/fetchAttempt', () => ({
    default: fetchAttemptSpy,
  }));
  vi.doMock('modules/exam/utils/draftStorage', () => ({
    default: { load: loadSpy },
  }));
  vi.doMock('modules/exam/pages/ExamPage/components/ResultRedirect', () => ({
    default: ResultRedirectSpy,
  }));
  vi.doMock('common/components/LoadingStatus', () => ({
    default: () => <p>กำลังโหลด</p>,
  }));

  const { default: SavedResultGate } = await import('.');

  const sent: ExamDraft = {
    revision: 3,
    place: { stage: ExamStage.Review },
    answers: {},
    attemptId: 'attempt-9',
  };
  const renderGate = () =>
    render(
      <SavedResultGate learnerId="learner-1" examId="design-exam">
        <p>แบบทดสอบ</p>
      </SavedResultGate>,
    );
  const exam = () => screen.queryByText('แบบทดสอบ');
  const load = () =>
    useResourceSpy.mock.calls[0]?.[0].load(new AbortController().signal);

  beforeEach(() => {
    loadSpy.mockReturnValue(sent);
    useResourceSpy.mockReturnValue({ status: ResourceStatus.Loading });
  });

  describe('nothing was sent', () => {
    describe('display', () => {
      it('should show the exam without asking the server', async () => {
        loadSpy.mockReturnValue(undefined);

        renderGate();

        expect(exam()).not.toBeNull();
        await load();
        expect(fetchAttemptSpy).not.toHaveBeenCalled();
        expect(loadSpy).toHaveBeenCalledWith({
          learnerId: 'learner-1',
          examId: 'design-exam',
        });
      });
    });
  });

  describe('something was sent', () => {
    describe('display', () => {
      it('should ask for that attempt before showing the exam', async () => {
        renderGate();

        expect(screen.getByText('กำลังโหลด')).toBeDefined();
        expect(exam()).toBeNull();
        await load();
        expect(fetchAttemptSpy).toHaveBeenCalledWith(
          expect.objectContaining({ attemptId: 'attempt-9' }),
        );
      });
    });
  });

  describe('the attempt was saved', () => {
    describe('display', () => {
      it('should open its result', () => {
        useResourceSpy.mockReturnValue({
          status: ResourceStatus.Ready,
          data: { id: 'attempt-9' },
          reload: vi.fn(),
          isReloading: false,
        });

        renderGate();

        expect(ResultRedirectSpy.mock.calls[0]?.[0]).toEqual({
          learnerId: 'learner-1',
          examId: 'design-exam',
          attemptId: 'attempt-9',
        });
        expect(exam()).toBeNull();
      });
    });
  });

  describe.each<{ name: string; resource: Resource<object> }>([
    { name: 'not there', resource: { status: ResourceStatus.NotFound } },
    {
      name: 'not loaded',
      resource: {
        status: ResourceStatus.Failed,
        problem: { code: LocalProblemCode.NoReply },
        reload: () => {},
        isReloading: false,
      },
    },
  ])('the attempt is $name', ({ resource }) => {
    describe('display', () => {
      it('should show the exam', () => {
        useResourceSpy.mockReturnValue(resource);

        renderGate();

        expect(exam()).not.toBeNull();
        expect(ResultRedirectSpy).not.toHaveBeenCalled();
      });
    });
  });
});
