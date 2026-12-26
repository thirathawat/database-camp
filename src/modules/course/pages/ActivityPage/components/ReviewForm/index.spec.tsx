import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ExerciseKind,
  LocalProblemCode,
  RefusalCode,
  ResourceStatus,
} from 'modules/api/constants';
import type {
  Resource,
  UseResourceParams,
} from 'modules/api/hooks/useResource/types';
import type { FetchSubmissionParams } from 'modules/api/services/fetchSubmission/types';
import type { Activity, Problem, Submission } from 'modules/api/types';
import type { AnswerFormProps } from 'modules/course/pages/ActivityPage/components/AnswerForm/types';
import { RequestKind } from 'modules/course/constants';
import type { ExclusiveRequest } from 'modules/course/hooks/useExclusiveRequest/types';
import type { UseReloadAfterEarlierRequestParams } from 'modules/course/hooks/useReloadAfterEarlierRequest/types';
import type { ReviewFormProps } from './types';

describe('<ReviewForm />', async () => {
  const reloadSpy = vi.fn();
  const fetchSubmissionSpy = vi.fn<(params: FetchSubmissionParams) => void>();
  const useResourceSpy =
    vi.fn<(params: UseResourceParams<Submission>) => Resource<Submission>>();
  const useReloadSpy =
    vi.fn<(params: UseReloadAfterEarlierRequestParams) => void>();
  const AnswerFormSpy = vi.fn<(props: AnswerFormProps) => ReactNode>(
    ({ submission }) => (
      <button type="button">ส่งคำตอบของ {submission?.id}</button>
    ),
  );

  vi.doMock('modules/api/hooks/useResource', () => ({
    default: useResourceSpy,
  }));
  vi.doMock('modules/api/services/fetchSubmission', () => ({
    default: fetchSubmissionSpy,
  }));
  vi.doMock('modules/course/hooks/useReloadAfterEarlierRequest', () => ({
    default: useReloadSpy,
  }));
  vi.doMock('modules/course/pages/ActivityPage/components/AnswerForm', () => ({
    default: AnswerFormSpy,
  }));

  const { default: ReviewForm } = await import('.');

  const activity: Activity = {
    id: 'review',
    title: 'ตรวจแผนภาพ',
    story: '',
    prompt: 'แผนภาพนี้ผิดตรงไหน',
    points: 10,
    isCompleted: false,
    exercise: { kind: ExerciseKind.PeerReview, diagramActivityId: 'draw' },
    hints: [],
  };
  const submission = (id: string): Submission => ({
    id,
    diagram: { tables: [], relationships: [] },
  });
  const first = submission('first');

  const requests: ExclusiveRequest = {
    pendingRequest: { kind: RequestKind.Answer },
    sendAs: vi.fn(),
  };
  const onRightSpy = vi.fn();
  const onRefusalSpy = vi.fn();
  const onNewAnswerSpy = vi.fn();
  const onReloadSpy = vi.fn();

  const loading: Resource<Submission> = { status: ResourceStatus.Loading };
  const notFound: Resource<Submission> = { status: ResourceStatus.NotFound };
  const ready = (
    changes: Partial<
      Extract<Resource<Submission>, { status: ResourceStatus.Ready }>
    > = {},
  ): Resource<Submission> => ({
    status: ResourceStatus.Ready,
    data: first,
    reload: reloadSpy,
    isReloading: false,
    ...changes,
  });
  const failed = (
    code: Problem['code'],
    isReloading = false,
  ): Resource<Submission> => ({
    status: ResourceStatus.Failed,
    problem: { code },
    reload: reloadSpy,
    isReloading,
  });

  const form = (changes: Partial<ReviewFormProps> = {}) => (
    <MemoryRouter>
      <p>ส่วนอื่นของหน้า</p>
      <ReviewForm
        lessonId="hotel"
        activity={activity}
        diagramActivityId="draw"
        requests={requests}
        onRight={onRightSpy}
        onRefusal={onRefusalSpy}
        onNewAnswer={onNewAnswerSpy}
        onReload={onReloadSpy}
        isReloading={false}
        {...changes}
      />
    </MemoryRouter>
  );

  const retry = () => screen.getByRole('button', { name: 'ลองอีกครั้ง' });
  const retrying = () => screen.getByRole('button', { name: 'กำลังลองอีกครั้ง' });
  const alert = () => screen.getByRole('alert').textContent;
  const answerForm = () => AnswerFormSpy.mock.lastCall?.[0];
  const loadedKey = () => useResourceSpy.mock.lastCall?.[0].key;
  const reloadParams = () => useReloadSpy.mock.lastCall?.[0];
  const anotherDiagram = () =>
    screen.queryByText('แผนภาพเดิมไม่มีแล้ว นี่คือแผนภาพใหม่');

  beforeEach(() => {
    useResourceSpy.mockReturnValue(ready());
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should load the diagram of the activity', async () => {
        render(form());
        const { signal } = new AbortController();

        await useResourceSpy.mock.lastCall?.[0].load(signal);

        expect(loadedKey()).toBe('review/0');
        expect(fetchSubmissionSpy).toHaveBeenCalledExactlyOnceWith({
          activityId: 'review',
          signal,
        });
      });

      it('should give the answer form the diagram to look at', () => {
        render(form());

        expect(answerForm()).toEqual({
          lessonId: 'hotel',
          activity,
          requests,
          onRight: onRightSpy,
          onRefusal: expect.any(Function),
          onNewAnswer: onNewAnswerSpy,
          submission: first,
        });
        expect(anotherDiagram()).toBeNull();
      });

      it('should keep a diagram on screen after an earlier request', () => {
        render(form());

        expect(reloadParams()).toEqual({
          pageKey: 'review',
        });
      });
    });

    describe('event', () => {
      it.each([RefusalCode.AnswerUnfit, LocalProblemCode.NoReply])(
        'should pass a refusal of %s on and keep the diagram',
        (code) => {
          render(form());

          act(() => answerForm()?.onRefusal(code));

          expect(onRefusalSpy).toHaveBeenCalledExactlyOnceWith(code);
          expect(reloadSpy).not.toHaveBeenCalled();
        },
      );
    });
  });

  describe('diagram is loading', () => {
    describe('display', () => {
      it('should offer nothing to send yet', () => {
        useResourceSpy.mockReturnValue(loading);

        render(form());

        expect(screen.queryByRole('button')).toBeNull();
        expect(AnswerFormSpy).not.toHaveBeenCalled();
        expect(reloadParams()?.onReload).toBeUndefined();
      });
    });
  });

  describe('own diagram was not submitted', () => {
    describe('display', () => {
      it('should lead to the diagram activity, with nothing refused', () => {
        useResourceSpy.mockReturnValue(failed(RefusalCode.ReviewClosed));

        render(form());

        const link = screen.getByRole('link', { name: 'ไปทำกิจกรรมแผนภาพ' });
        expect(link.getAttribute('href')).toBe(
          '/lessons/hotel/activities/draw',
        );
        expect(screen.queryByRole('button')).toBeNull();
        // NOTE: A refusal would load the lesson again, and this one again.
        expect(onRefusalSpy).not.toHaveBeenCalled();
        expect(onReloadSpy).not.toHaveBeenCalled();
      });

      it('should ask for the diagram again after an earlier request', () => {
        useResourceSpy.mockReturnValue(failed(RefusalCode.ReviewClosed));

        render(form());

        expect(reloadParams()?.onReload).toBe(reloadSpy);
      });
    });
  });

  describe('diagram could not be loaded', () => {
    describe('event', () => {
      it.each([LocalProblemCode.NoReply, RefusalCode.SignedOut])(
        'should say so for %s and load it again',
        async (code) => {
          useResourceSpy.mockReturnValue(failed(code));
          render(form());
          expect(alert()).toContain('โหลดแผนภาพที่จะตรวจไม่สำเร็จ');

          await userEvent.setup().click(retry());

          expect(reloadSpy).toHaveBeenCalledOnce();
        },
      );
    });
  });

  describe('activity is no longer a review', () => {
    describe('event', () => {
      it('should say so, and load the lesson and the diagram again', async () => {
        useResourceSpy.mockReturnValue(notFound);
        render(form());
        expect(alert()).toContain('แบบฝึกหัดนี้เปลี่ยนไปหรือปิดไปแล้ว');

        await userEvent.setup().click(retry());

        expect(onReloadSpy).toHaveBeenCalledOnce();
        expect(loadedKey()).toBe('review/1');
      });

      it('should keep saying why, busy, while the diagram loads', async () => {
        useResourceSpy.mockReturnValue(notFound);
        render(form());
        useResourceSpy.mockReturnValue(loading);

        await userEvent.setup().click(retry());

        expect(alert()).toContain('แบบฝึกหัดนี้เปลี่ยนไปหรือปิดไปแล้ว');
        expect(document.activeElement).toBe(retrying());
      });

      it('should stay busy while the lesson loads', () => {
        useResourceSpy.mockReturnValue(notFound);

        render(form({ isReloading: true }));

        expect(retrying()).toBeDefined();
      });
    });
  });

  describe('diagram under review is gone', () => {
    const sendToGone = () => {
      const view = render(form());
      act(() => answerForm()?.onRefusal(RefusalCode.SubmissionGone));
      return view;
    };

    describe('event', () => {
      it('should ask for another and pass the refusal on', () => {
        sendToGone();

        expect(reloadSpy).toHaveBeenCalledOnce();
        expect(onRefusalSpy).toHaveBeenCalledExactlyOnceWith(
          RefusalCode.SubmissionGone,
        );
        expect(anotherDiagram()).toBeNull();
      });

      it('should say so beside the other one, in the same form', () => {
        const { rerender } = sendToGone();
        const send = screen.getByRole('button');
        send.focus();

        useResourceSpy.mockReturnValue(ready({ data: submission('second') }));
        rerender(form());

        expect(anotherDiagram()).not.toBeNull();
        expect(answerForm()?.submission?.id).toBe('second');
        expect(document.activeElement).toBe(send);
      });
    });

    describe('other diagram cannot be loaded', () => {
      const reloadProblem = { code: LocalProblemCode.NoReply };

      describe('event', () => {
        it('should say so and load it on another try', async () => {
          const { rerender } = sendToGone();
          useResourceSpy.mockReturnValue(ready({ reloadProblem }));
          rerender(form());
          expect(alert()).toContain('โหลดแผนภาพใหม่ไม่สำเร็จ');
          expect(anotherDiagram()).toBeNull();

          await userEvent.setup().click(retry());

          expect(reloadSpy).toHaveBeenCalledTimes(2);
        });

        it('should say it is trying for the next diagram', () => {
          useResourceSpy.mockReturnValue(
            ready({ reloadProblem, isReloading: true }),
          );

          render(form());

          expect(retrying()).toBeDefined();
        });
      });
    });
  });

  describe.each`
    part                             | before                              | meanwhile
    ${'the diagram'}                 | ${failed(LocalProblemCode.NoReply)} | ${failed(LocalProblemCode.NoReply, true)}
    ${'a review that was not there'} | ${notFound}                         | ${loading}
  `('loading $part is tried again', ({ before, meanwhile }) => {
    describe('event', () => {
      it('should keep the focus on the button, then at this part', async () => {
        useResourceSpy.mockReturnValue(before);
        const { rerender } = render(form());
        useResourceSpy.mockReturnValue(meanwhile);

        await userEvent.setup().click(retry());
        rerender(form());
        expect(document.activeElement).toBe(retrying());
        useResourceSpy.mockReturnValue(ready());
        rerender(form());

        await waitFor(() =>
          expect(document.activeElement).not.toBe(document.body),
        );
        expect(
          document.activeElement?.contains(
            screen.getByRole('button', { name: 'ส่งคำตอบของ first' }),
          ),
        ).toBe(true);
        expect(
          document.activeElement?.contains(screen.getByText('ส่วนอื่นของหน้า')),
        ).toBe(false);
      });
    });
  });
});
