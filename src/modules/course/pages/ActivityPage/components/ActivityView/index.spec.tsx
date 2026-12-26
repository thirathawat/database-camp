import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import {
  ExerciseKind,
  LocalProblemCode,
  RefusalCode,
} from 'modules/api/constants';
import readSample from 'modules/api/testUtils/readSample';
import type { Activity, Lesson, Problem } from 'modules/api/types';
import type { LessonNextStepProps } from 'modules/course/components/LessonNextStep/types';
import { RequestKind } from 'modules/course/constants';
import type { AnswerFormProps } from 'modules/course/pages/ActivityPage/components/AnswerForm/types';
import type { HintListProps } from 'modules/course/pages/ActivityPage/components/HintList/types';
import type { ReviewFormProps } from 'modules/course/pages/ActivityPage/components/ReviewForm/types';
import type { ExclusiveRequest } from 'modules/course/hooks/useExclusiveRequest/types';
import type { ActivityViewProps } from './types';

describe('<ActivityView />', async () => {
  const AnswerFormSpy = vi.fn<(props: AnswerFormProps) => ReactNode>(() => (
    <button type="button">ส่งคำตอบ</button>
  ));
  const ReviewFormSpy = vi.fn<(props: ReviewFormProps) => ReactNode>(() => (
    <button type="button">ส่งผลตรวจ</button>
  ));
  const HintListSpy = vi.fn<(props: HintListProps) => ReactNode>(() => null);
  const LessonNextStepSpy = vi.fn<(props: LessonNextStepProps) => ReactNode>(
    () => null,
  );

  vi.doMock('modules/course/pages/ActivityPage/components/AnswerForm', () => ({
    default: AnswerFormSpy,
  }));
  vi.doMock('modules/course/pages/ActivityPage/components/ReviewForm', () => ({
    default: ReviewFormSpy,
  }));
  vi.doMock('modules/course/pages/ActivityPage/components/HintList', () => ({
    default: HintListSpy,
  }));
  vi.doMock('modules/course/components/LessonNextStep', () => ({
    default: LessonNextStepSpy,
  }));

  const { default: ActivityView } = await import('.');

  const lesson = readSample('responses/lesson.json') as Lesson;
  const activityOf = (id: string): Activity => {
    const activity = lesson.activities.find((found) => found.id === id);
    if (!activity) {
      throw new Error(`the sample lesson has no activity ${id}`);
    }
    return activity;
  };
  // NOTE: Neither first in the lesson nor named after it, so neither passes for it.
  const sort: Activity = {
    ...activityOf('sort'),
    story: 'A small hotel by the sea.',
    hints: [{ id: 'sort-1', cost: 5 }],
  };

  const requests: ExclusiveRequest = { sendAs: vi.fn() };
  const onReloadSpy = vi.fn();
  const onActivityGoneSpy = vi.fn();

  const view = (
    activity: Activity,
    changes: Partial<ActivityViewProps> = {},
  ) => (
    <MemoryRouter>
      <ActivityView
        lesson={lesson}
        activity={activity}
        requests={requests}
        onReload={onReloadSpy}
        onActivityGone={onActivityGoneSpy}
        isReloading={false}
        {...changes}
      />
    </MemoryRouter>
  );
  const renderView = (
    activity: Activity,
    changes: Partial<ActivityViewProps> = {},
  ) => render(view(activity, changes));

  const answerForm = () => AnswerFormSpy.mock.lastCall?.[0];
  const hintList = () => HintListSpy.mock.lastCall?.[0];
  const nextStep = () => LessonNextStepSpy.mock.lastCall?.[0];
  const completedIds = () =>
    nextStep()
      ?.activities.filter(({ isCompleted }) => isCompleted)
      .map(({ id }) => id);
  const currentStep = () => screen.getByRole('link', { current: 'step' });
  const formCallbacks = {
    onRight: expect.any(Function),
    onRefusal: expect.any(Function),
    onNewAnswer: expect.any(Function),
  };

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the activity below the lesson it belongs to', () => {
        renderView(sort);

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
          'Sort',
        );
        expect(screen.getByText('Designing a hotel')).toBeDefined();
        expect(
          screen.getByRole('heading', { level: 2, name: 'คำถาม' }),
        ).toBeDefined();
        expect(screen.getByText(sort.prompt)).toBeDefined();
        expect(
          within(screen.getByRole('region', { name: 'เรื่องราว' })).getByText(
            'A small hotel by the sea.',
          ),
        ).toBeDefined();
        expect(currentStep().textContent).toContain('Sort');
        expect(LessonNextStepSpy).not.toHaveBeenCalled();
      });

      it('should open the story again beside the question', async () => {
        renderView(sort);

        await userEvent.click(
          screen.getByRole('button', { name: 'ดูเรื่องราวอีกครั้ง' }),
        );

        expect(
          within(screen.getByRole('dialog')).getByText(
            'A small hotel by the sea.',
          ),
        ).toBeDefined();
      });

      it('should give the exercise and the hints their activity', () => {
        renderView(sort);

        expect(answerForm()).toEqual({
          lessonId: 'hotel',
          activity: sort,
          requests,
          ...formCallbacks,
        });
        expect(hintList()).toEqual({
          activityId: 'sort',
          hints: sort.hints,
          requests,
          onRefusal: expect.any(Function),
        });
        expect(ReviewFormSpy).not.toHaveBeenCalled();
      });
    });

    describe('event', () => {
      it('should show the own completion at once and lead on', () => {
        renderView(sort);

        act(() => answerForm()?.onRight());

        expect(
          within(currentStep()).getByRole('img', { name: 'ตอบถูกแล้ว' }),
        ).toBeDefined();
        expect(nextStep()).toMatchObject({
          lessonId: 'hotel',
          afterActivityId: 'sort',
        });
        expect(completedIds()).toEqual(['choice', 'match', 'sort']);
        expect(onReloadSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('activity has no story', () => {
    describe('display', () => {
      it('should leave the story out', () => {
        renderView(activityOf('blanks'));

        expect(screen.queryByRole('region', { name: 'เรื่องราว' })).toBeNull();
        expect(
          screen.queryByRole('button', { name: 'ดูเรื่องราวอีกครั้ง' }),
        ).toBeNull();
      });
    });
  });

  describe('activity was completed before', () => {
    describe('display', () => {
      it('should lead on without another answer', () => {
        renderView(activityOf('choice'));

        expect(nextStep()).toEqual({
          lessonId: 'hotel',
          activities: lesson.activities,
          afterActivityId: 'choice',
        });
      });
    });
  });

  describe('activity is a peer review', () => {
    describe('display', () => {
      it('should give the review form the activity it reviews', () => {
        renderView(activityOf('review'), { isReloading: true });

        expect(ReviewFormSpy.mock.lastCall?.[0]).toEqual({
          lessonId: 'hotel',
          activity: activityOf('review'),
          requests,
          diagramActivityId: 'draw',
          onReload: onReloadSpy,
          isReloading: true,
          ...formCallbacks,
        });
        expect(AnswerFormSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('lesson on screen is out of date', () => {
    describe('event', () => {
      it.each([
        [RefusalCode.AnswerUnfit, 1],
        [RefusalCode.NotFound, 1],
        [RefusalCode.ReviewClosed, 1],
        [LocalProblemCode.NoReply, 0],
      ])(
        'should load it again after %s on an answer: %i times',
        (code, times) => {
          renderView(sort);

          act(() => answerForm()?.onRefusal(code));

          expect(onReloadSpy).toHaveBeenCalledTimes(times);
        },
      );

      it('should load it again after a refused hint', () => {
        renderView(sort);

        act(() => hintList()?.onRefusal(RefusalCode.HintChanged));

        expect(onReloadSpy).toHaveBeenCalledOnce();
      });
    });
  });

  describe('activity is gone', () => {
    describe('event', () => {
      it.each([
        [RefusalCode.NotFound, [[RequestKind.Answer]]],
        [RefusalCode.AnswerUnfit, []],
      ])('should tell of it when an answer ends in %s', (code, calls) => {
        renderView(sort);

        act(() => answerForm()?.onRefusal(code));

        expect(onActivityGoneSpy.mock.calls).toEqual(calls);
      });

      it.each([
        [RefusalCode.NotFound, [[RequestKind.Hint]]],
        [RefusalCode.HintChanged, []],
      ])('should tell of it when a hint ends in %s', (code, calls) => {
        renderView(sort);

        act(() => hintList()?.onRefusal(code));

        expect(onActivityGoneSpy.mock.calls).toEqual(calls);
      });
    });
  });

  describe('exercise changes to or from a peer review', () => {
    const graded: Activity = sort;
    const reviewed: Activity = {
      ...sort,
      exercise: { kind: ExerciseKind.PeerReview, diagramActivityId: 'draw' },
    };
    const directions: [string, Activity, Activity][] = [
      ['to', graded, reviewed],
      ['from', reviewed, graded],
    ];
    const formOf = (activity: Activity) =>
      (activity === reviewed ? ReviewFormSpy : AnswerFormSpy).mock
        .lastCall?.[0];
    const button = (name: string) => screen.getByRole('button', { name });
    const oldButton = (activity: Activity) =>
      button(activity === reviewed ? 'ส่งผลตรวจ' : 'ส่งคำตอบ');
    const announced = () => screen.getByRole('status');
    const refuse = (
      activity: Activity,
      code: Problem['code'] = RefusalCode.AnswerUnfit,
    ) => act(() => formOf(activity)?.onRefusal(code));
    const answerAgain = (activity: Activity) =>
      act(() => formOf(activity)?.onNewAnswer());

    describe('display', () => {
      it.each(directions)(
        'should tell why the refused form is gone, %s a peer review',
        (_direction, before, after) => {
          const { rerender } = renderView(before);
          const region = announced();
          expect(region.textContent).toBe('');
          oldButton(before).focus();

          refuse(before);
          rerender(view(after));

          expect(announced()).toBe(region);
          expect(region.textContent).toContain(
            'แบบฝึกหัดนี้ถูกแก้ไข คำตอบครั้งนี้จึงไม่ถูกนับ',
          );
          expect(region.contains(document.activeElement)).toBe(true);
        },
      );

      it.each<[Problem['code'], boolean]>([
        [RefusalCode.ReviewClosed, true],
        [RefusalCode.NotFound, true],
        [LocalProblemCode.NoReply, false],
      ])('should tell of it after %s: %s', (code, isTold) => {
        const { rerender } = renderView(graded);

        refuse(graded, code);
        rerender(view(reviewed));

        expect(announced().textContent !== '').toBe(isTold);
      });

      it('should leave the focus of a learner who moved on', () => {
        const { rerender } = renderView(graded);
        refuse(graded);
        currentStep().focus();

        rerender(view(reviewed));

        expect(announced().textContent).not.toBe('');
        expect(document.activeElement).toBe(currentStep());
      });

      it.each(directions)(
        'should say nothing with no answer refused, %s a peer review',
        (_direction, before, after) => {
          const { rerender } = renderView(before);
          act(() => hintList()?.onRefusal(RefusalCode.HintChanged));

          rerender(view(after));

          expect(announced().textContent).toBe('');
        },
      );

      it.each<[string, Activity]>([
        ['a graded exercise', graded],
        ['a peer review', reviewed],
      ])(
        'should leave the form to tell of it when the kind stays, for %s',
        (_kind, before) => {
          const { rerender } = renderView(before);
          oldButton(before).focus();

          refuse(before);
          rerender(view({ ...before, exercise: { ...before.exercise } }));

          expect(announced().textContent).toBe('');
          expect(document.activeElement).toBe(oldButton(before));
        },
      );
    });

    describe('event', () => {
      it.each(directions)(
        'should drop it once the learner starts on the new form, %s a peer review',
        (_direction, before, after) => {
          const { rerender } = renderView(before);
          refuse(before);
          rerender(view(after));

          answerAgain(after);

          expect(announced().textContent).toBe('');
        },
      );

      it('should say nothing once it is sent again and is right', () => {
        const { rerender } = renderView(graded);
        refuse(graded);
        rerender(
          view(graded, { reloadProblem: { code: LocalProblemCode.NoReply } }),
        );
        answerAgain(graded);
        act(() => formOf(graded)?.onRight());

        rerender(view(reviewed));

        expect(announced().textContent).toBe('');
      });
    });
  });

  describe('lesson could not be loaded again', () => {
    describe('event', () => {
      it('should offer to try again and keep the exercise', async () => {
        const user = userEvent.setup();
        renderView(sort, { reloadProblem: { code: LocalProblemCode.NoReply } });

        expect(screen.getByRole('alert').textContent).toContain(
          'โหลดแบบฝึกหัดใหม่ไม่สำเร็จ',
        );
        expect(AnswerFormSpy).toHaveBeenCalled();
        await user.click(screen.getByRole('button', { name: 'ลองอีกครั้ง' }));
        expect(onReloadSpy).toHaveBeenCalledOnce();
      });
    });
  });

  describe('lesson is being loaded again after a failure', () => {
    describe('display', () => {
      it('should say it is trying', () => {
        renderView(sort, {
          reloadProblem: { code: LocalProblemCode.NoReply },
          isReloading: true,
        });

        expect(
          screen.getByRole('button', { name: 'กำลังลองอีกครั้ง' }),
        ).toBeDefined();
      });
    });
  });
});
