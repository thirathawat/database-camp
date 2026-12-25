import { useId } from 'react';
import { generatePath, Link } from 'react-router';
import Panel from 'common/components/Panel';
import ProgressBars from 'common/components/ProgressBars';
import { NextStepKind } from 'modules/api/constants';
import NextStepButton from 'modules/course/components/NextStepButton';
import NextStepScene from 'modules/course/pages/CoursePage/components/NextStepScene';
import * as locales from 'modules/course/pages/CoursePage/locales';
import getNextStepLink from 'modules/course/utils/getNextStepLink';
import { SitePath } from 'modules/root/paths';
import { EYEBROW_MAPPER } from './mappers';
import styles from './styles.module.css';
import type { NextStepPanelProps } from './types';

/** What to do next, at the top of the course. */
export default function NextStepPanel({
  course,
  learnerId,
}: NextStepPanelProps) {
  const titleId = useId();
  const { nextStep, topics } = course;
  const link = getNextStepLink({ course, learnerId });
  const lessonId =
    nextStep.kind === NextStepKind.Lesson ? nextStep.id : undefined;
  const topic = topics.find(({ lessons }) =>
    lessons.some(({ id }) => id === lessonId),
  );
  const lesson = topic?.lessons.find(({ id }) => id === lessonId);
  const isPlacement = nextStep.kind === NextStepKind.PlacementTest;
  const firstLesson = topics.flatMap(({ lessons }) => lessons)[0];

  return (
    <Panel className={styles.panel} variant="nextStep">
      <div className={styles.words}>
        <p>
          {lesson && lesson.completedCount > 0
            ? locales.CONTINUE_EYEBROW
            : EYEBROW_MAPPER[nextStep.kind]}
        </p>
        <h1 id={titleId}>{link.title ?? locales.ALL_DONE}</h1>
        {topic && lesson && (
          <div className={styles.progress}>
            <p>{locales.topicName(topic.title)}</p>
            <ProgressBars
              doneCount={lesson.completedCount}
              totalCount={lesson.activityCount}
            />
            <p>
              {locales.doneActivities({
                doneCount: lesson.completedCount,
                totalCount: lesson.activityCount,
              })}
            </p>
          </div>
        )}
        {isPlacement && <p>{locales.PLACEMENT_NOTE}</p>}
        <div className={styles.actions}>
          <NextStepButton to={link.path} aria-describedby={titleId}>
            {link.label}
          </NextStepButton>
          {isPlacement && firstLesson && (
            <Link
              className={styles.firstLesson}
              to={generatePath(SitePath.Lesson, { lessonId: firstLesson.id })}
            >
              {locales.startFirstLesson(firstLesson.title)}
            </Link>
          )}
        </div>
      </div>
      <NextStepScene className={styles.scene} />
    </Panel>
  );
}
