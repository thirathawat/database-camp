import { generatePath } from 'react-router';
import CourseStepLink from 'modules/course/components/CourseStepLink';
import NextStepLink from 'modules/course/components/NextStepLink';
import * as locales from 'modules/course/locales';
import { SitePath } from 'modules/root/paths';
import type { LessonNextStepProps } from './types';

/**
 * The orange button within a lesson: the next activity that is not completed,
 * or else the next step of the course.
 */
export default function LessonNextStep({
  lessonId,
  activities,
  afterActivityId,
}: LessonNextStepProps) {
  const start = activities.findIndex(({ id }) => id === afterActivityId) + 1;
  const index = activities.findIndex(
    (activity, position) => position >= start && !activity.isCompleted,
  );
  const next = activities[index];

  if (!next) {
    return <CourseStepLink />;
  }
  const path = generatePath(SitePath.Activity, {
    lessonId,
    activityId: next.id,
  });

  return (
    <NextStepLink
      label={locales.doActivity(index + 1)}
      path={path}
      title={next.title}
    />
  );
}
