import { generatePath } from 'react-router';
import { NextStepKind } from 'modules/api/constants';
import * as locales from 'modules/course/locales';
import { SitePath } from 'modules/root/paths';
import type { GetNextStepLinkParams, NextStepLink } from './types';

/**
 * Says where the next step of the course leads and what its button says.
 *
 * @example
 * ```ts
 * getNextStepLink({ course, learnerId: account.id })
 * // { label: 'เริ่มบทเรียน', path: '/lessons/hotel', title: 'ออกแบบโรงแรม' }
 * ```
 */
export default function getNextStepLink({
  course,
  learnerId,
}: GetNextStepLinkParams): NextStepLink {
  const { nextStep, topics } = course;
  switch (nextStep.kind) {
    case NextStepKind.PlacementTest:
      return {
        label: locales.TAKE_PLACEMENT_TEST,
        path: generatePath(SitePath.Exam, { examId: nextStep.id }),
        title: nextStep.title,
      };
    case NextStepKind.Exam:
      return {
        label: locales.TAKE_EXAM,
        path: generatePath(SitePath.Exam, { examId: nextStep.id }),
        title: nextStep.title,
      };
    case NextStepKind.Lesson: {
      const isStarted = topics.some(({ lessons }) =>
        lessons.some(
          ({ id, completedCount }) => id === nextStep.id && completedCount > 0,
        ),
      );
      return {
        label: isStarted ? locales.CONTINUE_LESSON : locales.START_LESSON,
        path: generatePath(SitePath.Lesson, { lessonId: nextStep.id }),
        title: nextStep.title,
      };
    }
    case NextStepKind.Profile:
      return {
        label: locales.OPEN_PROFILE,
        path: generatePath(SitePath.Profile, { learnerId }),
      };
  }
}
