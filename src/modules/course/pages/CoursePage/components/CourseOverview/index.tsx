import { useId } from 'react';
import EmptyStatus from 'common/components/EmptyStatus';
import { NextStepKind } from 'modules/api/constants';
import NextStepPanel from 'modules/course/pages/CoursePage/components/NextStepPanel';
import TopicCard from 'modules/course/pages/CoursePage/components/TopicCard';
import * as locales from 'modules/course/pages/CoursePage/locales';
import styles from './styles.module.css';
import type { CourseOverviewProps } from './types';

/** The next step and every topic in order. */
export default function CourseOverview({
  course,
  learnerId,
}: CourseOverviewProps) {
  const headingId = useId();
  const { nextStep, topics } = course;

  if (topics.every(({ lessons }) => lessons.length === 0)) {
    return (
      <>
        <h1>{locales.COURSE}</h1>
        <EmptyStatus>{locales.NO_LESSONS}</EmptyStatus>
      </>
    );
  }

  return (
    <>
      <NextStepPanel course={course} learnerId={learnerId} />
      <section className={styles.topics} aria-labelledby={headingId}>
        <h2 id={headingId}>{locales.ALL_TOPICS}</h2>
        <div className={styles.cards}>
          {topics.map((topic) => (
            <TopicCard
              key={topic.id}
              topic={topic}
              nextLessonId={
                nextStep.kind === NextStepKind.Lesson ? nextStep.id : undefined
              }
            />
          ))}
        </div>
      </section>
    </>
  );
}
