import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ExerciseKind,
  LocalProblemCode,
  RefusalCode,
} from 'modules/api/constants';
import type { Activity, Exercise, Submission } from 'modules/api/types';
import { RequestKind } from 'modules/course/constants';
import { FeedbackKind } from 'modules/course/pages/ActivityPage/constants';
import type {
  UseAnswerSubmissionParams,
  UseAnswerSubmissionReturn,
} from 'modules/course/pages/ActivityPage/hooks/useAnswerSubmission/types';
import type { ExclusiveRequest } from 'modules/course/hooks/useExclusiveRequest/types';
import type { Feedback } from 'modules/course/pages/ActivityPage/types';
import type { AnswerFormProps } from './types';

describe('<AnswerForm />', async () => {
  const submitSpy = vi.fn<UseAnswerSubmissionReturn['submit']>();
  const clearFeedbackSpy = vi.fn();
  const useAnswerSubmissionSpy =
    vi.fn<(params: UseAnswerSubmissionParams) => UseAnswerSubmissionReturn>();
  vi.doMock(
    'modules/course/pages/ActivityPage/hooks/useAnswerSubmission',
    () => ({ default: useAnswerSubmissionSpy }),
  );
  // jsdom has no layout, which the picture of a diagram measures.
  vi.doMock('modules/exercise/components/DiagramPicture', () => ({
    default: () => null,
  }));

  const { default: AnswerForm } = await import('.');

  const activity: Activity = {
    id: 'choice',
    title: 'เลือกคำ',
    story: '',
    prompt: 'ข้อใดถูก',
    points: 10,
    isCompleted: false,
    exercise: {
      kind: ExerciseKind.MultipleChoice,
      options: [
        { id: 'a', text: 'Guest' },
        { id: 'b', text: 'Room' },
      ],
      choosesSeveral: false,
    },
    hints: [],
  };
  const peerReview: Exercise = {
    kind: ExerciseKind.PeerReview,
    diagramActivityId: 'draw',
  };
  const submission = (id: string): Submission => ({
    id,
    diagram: { tables: [], relationships: [] },
  });

  const requests: ExclusiveRequest = { sendAs: vi.fn() };
  const onRightSpy = vi.fn();
  const onRefusalSpy = vi.fn();
  const onNewAnswerSpy = vi.fn();

  const form = (changes: Partial<AnswerFormProps> = {}) => (
    <MemoryRouter>
      <AnswerForm
        lessonId="hotel"
        activity={activity}
        requests={requests}
        onRight={onRightSpy}
        onRefusal={onRefusalSpy}
        onNewAnswer={onNewAnswerSpy}
        {...changes}
      />
    </MemoryRouter>
  );

  const showFeedback = (feedback?: Feedback) =>
    useAnswerSubmissionSpy.mockReturnValue({
      feedback,
      submit: submitSpy,
      clearFeedback: clearFeedbackSpy,
    });
  const option = (name: string) =>
    screen.getByRole<HTMLInputElement>('radio', { name });
  const send = () => screen.getByRole('button', { name: 'ส่งคำตอบ' });
  const result = () => screen.getByRole('status').textContent;

  beforeEach(() => {
    showFeedback();
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should have the answer to this activity graded', () => {
        const { container } = render(form());

        const params = useAnswerSubmissionSpy.mock.lastCall?.[0];
        expect(params).toEqual({
          activityId: 'choice',
          exercise: activity.exercise,
          fieldId: expect.any(String),
          requests,
          onRight: onRightSpy,
          onRefusal: onRefusalSpy,
        });
        expect(
          container.querySelector(`[id^="${params?.fieldId}"]`),
        ).not.toBeNull();
      });
    });

    describe('event', () => {
      it('should send what is chosen', async () => {
        const user = userEvent.setup();
        render(form());

        await user.click(option('Guest'));
        await user.click(send());

        expect(submitSpy).toHaveBeenCalledExactlyOnceWith({
          kind: ExerciseKind.MultipleChoice,
          optionIds: ['a'],
        });
        expect(option('Guest').checked).toBe(true);
      });

      it('should forget the result once the answer changes', async () => {
        render(form());

        await userEvent.setup().click(option('Room'));

        expect(clearFeedbackSpy).toHaveBeenCalledOnce();
      });

      it('should tell of a new answer on a change and on sending', async () => {
        const user = userEvent.setup();
        render(form());

        await user.click(option('Room'));
        expect(onNewAnswerSpy).toHaveBeenCalledOnce();

        await user.click(send());
        expect(onNewAnswerSpy).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe('there is a result', () => {
    describe('display', () => {
      it.each<[Feedback, string]>([
        [{ kind: FeedbackKind.Wrong }, 'ยังไม่ถูก'],
        [{ kind: FeedbackKind.Right, pointsEarned: 10 }, 'ถูกต้อง ได้ 10 แต้ม'],
        [
          { kind: FeedbackKind.Refused, code: LocalProblemCode.NoReply },
          'คำตอบอาจไปไม่ถึงระบบ',
        ],
      ])('should announce %o', (feedback, message) => {
        showFeedback(feedback);

        render(form());

        expect(result()).toContain(message);
      });
    });
  });

  describe('the answer is graded right', () => {
    describe('display', () => {
      it('should move from the send button to the result', () => {
        const { rerender } = render(form());
        send().focus();

        showFeedback({ kind: FeedbackKind.Right, pointsEarned: 10 });
        rerender(form());

        expect(document.activeElement?.textContent).toBe('ถูกต้อง ได้ 10 แต้ม');
      });
    });
  });

  describe('review is closed', () => {
    describe('display', () => {
      it('should lead to the diagram activity of this lesson', () => {
        showFeedback({
          kind: FeedbackKind.Refused,
          code: RefusalCode.ReviewClosed,
        });

        render(form({ activity: { ...activity, exercise: peerReview } }));

        expect(
          screen
            .getByRole('link', { name: 'ไปทำกิจกรรมแผนภาพ' })
            .getAttribute('href'),
        ).toBe('/lessons/hotel/activities/draw');
      });
    });
  });

  describe('answer is being sent', () => {
    describe('display', () => {
      it('should say so and keep the answer from changing', () => {
        render(
          form({
            requests: { ...requests, pendingKind: RequestKind.Answer },
          }),
        );

        expect(
          screen
            .getByRole('button', { name: 'กำลังส่ง' })
            .getAttribute('aria-disabled'),
        ).toBe('true');
        expect(option('Guest').matches(':disabled')).toBe(true);
      });
    });
  });

  describe('a hint is being opened', () => {
    describe('display', () => {
      it('should say that sending waits, and leave the answer usable', () => {
        render(
          form({ requests: { ...requests, pendingKind: RequestKind.Hint } }),
        );

        expect(
          screen
            .getByRole('button', { name: 'รอเปิดคำใบ้' })
            .getAttribute('aria-disabled'),
        ).toBe('true');
        expect(option('Guest').matches(':disabled')).toBe(false);
      });
    });
  });

  describe('there is a diagram under review', () => {
    describe('display', () => {
      it('should show the diagram', () => {
        render(
          form({
            activity: { ...activity, exercise: peerReview },
            submission: submission('first'),
          }),
        );

        expect(
          screen.getByRole('heading', { name: 'ตรวจแผนภาพนี้' }),
        ).toBeDefined();
      });
    });

    describe('event', () => {
      it('should send its ID, and start over for another diagram', async () => {
        const user = userEvent.setup();
        const review = { ...activity, exercise: peerReview };
        const flaw = () =>
          screen.getByRole<HTMLInputElement>('checkbox', { name: 'ขาดตาราง' });
        const view = (id: string) =>
          form({ activity: review, submission: submission(id) });
        const { rerender } = render(view('first'));
        await user.click(flaw());

        await user.click(send());
        rerender(view('second'));

        expect(submitSpy).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({ submissionId: 'first' }),
        );
        expect(flaw().checked).toBe(false);
      });
    });
  });

  describe('lesson is loaded again', () => {
    describe('display', () => {
      it('should keep the answer that still fits', async () => {
        const { rerender } = render(form());
        await userEvent.setup().click(option('Guest'));

        rerender(form({ activity: structuredClone(activity) }));

        expect(option('Guest').checked).toBe(true);
      });
    });
  });
});
