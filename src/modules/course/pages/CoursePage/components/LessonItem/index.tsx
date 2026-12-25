import { ArrowRight } from 'lucide-react';
import { generatePath, Link } from 'react-router';
import hiddenStyles from 'common/styles/visuallyHidden.module.css';
import ProgressMarker from 'modules/course/components/ProgressMarker';
import * as locales from 'modules/course/pages/CoursePage/locales';
import isLessonFinished from 'modules/course/pages/CoursePage/utils/isLessonFinished';
import { SitePath } from 'modules/root/paths';
import styles from './styles.module.css';
import type { LessonItemProps } from './types';

/** One lesson of a topic in the course. */
export default function LessonItem({
  lesson,
  number,
  isNext,
}: LessonItemProps) {
  return (
    <li>
      <Link
        className={`${styles.lesson} ${isNext ? styles.next : ''}`}
        to={generatePath(SitePath.Lesson, { lessonId: lesson.id })}
      >
        <ProgressMarker
          number={number}
          doneLabel={
            isLessonFinished(lesson) ? locales.FINISHED_LESSON : undefined
          }
        />{' '}
        <span className={styles.title}>{lesson.title}</span>
        {isNext && (
          <>
            {' '}
            <span className={hiddenStyles.visuallyHidden}>
              {locales.NEXT_LESSON}
            </span>
            <ArrowRight className={styles.arrow} aria-hidden="true" />
          </>
        )}
      </Link>
    </li>
  );
}
