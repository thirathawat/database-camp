import { generatePath } from 'react-router';
import * as adminLocales from 'modules/admin/locales';
import ContentRow from 'modules/admin/pages/ContentPage/components/ContentRow';
import sortByPosition from 'modules/admin/utils/sortByPosition';
import { SitePath } from 'modules/root/paths';
import styles from './styles.module.css';
import type { LessonRowsProps } from './types';

export default function LessonRows({ lessons }: LessonRowsProps) {
  return (
    <ul className={styles.rows}>
      {sortByPosition(lessons).map(({ id, isPublished, content }) => (
        <ContentRow
          key={id}
          to={generatePath(SitePath.AdminLesson, { lessonId: id })}
          name={`${content.position}. ${adminLocales.nameLesson(content.title)}`}
          isPublished={isPublished}
        />
      ))}
    </ul>
  );
}
