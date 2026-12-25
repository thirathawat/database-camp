import { BookOpen } from 'lucide-react';
import { generatePath } from 'react-router';
import * as locales from 'modules/course/locales';
import { SitePath } from 'modules/root/paths';
import ActivityStep from './components/ActivityStep';
import StepLink from './components/StepLink';
import styles from './styles.module.css';
import type { LessonStepsProps } from './types';

/** The reading and the activities of a lesson, in place of a second menu. */
export default function LessonSteps({
  lessonId,
  activities,
  currentActivityId,
}: LessonStepsProps) {
  return (
    <nav aria-label={locales.LESSON_STEPS}>
      <ol className={styles.steps}>
        <li>
          <StepLink
            to={generatePath(SitePath.Lesson, { lessonId })}
            isCurrent={currentActivityId === undefined}
            marker={<BookOpen aria-hidden="true" />}
          >
            {locales.READ_LESSON}
          </StepLink>
        </li>
        {activities.map((activity, index) => (
          <li key={activity.id}>
            <ActivityStep
              lessonId={lessonId}
              activity={activity}
              number={index + 1}
              isCurrent={activity.id === currentActivityId}
            />
          </li>
        ))}
      </ol>
    </nav>
  );
}
