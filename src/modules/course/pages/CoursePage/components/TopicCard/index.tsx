import { useId } from 'react';
import Panel from 'common/components/Panel';
import ProgressDisks from 'common/components/ProgressDisks';
import LessonItem from 'modules/course/pages/CoursePage/components/LessonItem';
import TopicExamLink from 'modules/course/pages/CoursePage/components/TopicExamLink';
import * as locales from 'modules/course/pages/CoursePage/locales';
import isLessonFinished from 'modules/course/pages/CoursePage/utils/isLessonFinished';
import styles from './styles.module.css';
import type { TopicCardProps } from './types';

/** A topic with its progress, lessons and exam. */
export default function TopicCard({ topic, nextLessonId }: TopicCardProps) {
  const titleId = useId();
  const { title, summary, lessons, exam } = topic;
  const finishedCount = lessons.filter(isLessonFinished).length;
  const totalCount = lessons.length;

  return (
    <Panel className={styles.card} aria-labelledby={titleId}>
      <ProgressDisks
        className={styles.disks}
        doneCount={finishedCount}
        totalCount={totalCount}
      />
      <div className={styles.words}>
        {topic.isRecommended && (
          <span className={styles.recommended}>{locales.RECOMMENDED}</span>
        )}
        <h3 id={titleId}>{title}</h3>
        {summary && <p className={styles.summary}>{summary}</p>}
        <p>
          {totalCount > 0
            ? locales.finishedLessons({ finishedCount, totalCount })
            : locales.NO_LESSONS}
        </p>
      </div>
      {totalCount > 0 && (
        <ol className={styles.lessons}>
          {lessons.map((lesson, index) => (
            <LessonItem
              key={lesson.id}
              lesson={lesson}
              number={index + 1}
              isNext={lesson.id === nextLessonId}
            />
          ))}
        </ol>
      )}
      {exam && (
        <div className={styles.exam}>
          <TopicExamLink exam={exam} topicTitle={title} />
        </div>
      )}
    </Panel>
  );
}
