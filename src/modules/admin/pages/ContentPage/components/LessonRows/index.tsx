import { generatePath } from 'react-router';
import * as adminLocales from 'modules/admin/locales';
import ContentRow from 'modules/admin/pages/ContentPage/components/ContentRow';
import ContentRows from 'modules/admin/pages/ContentPage/components/ContentRows';
import sortByPosition from 'modules/admin/utils/sortByPosition';
import { SitePath } from 'modules/root/paths';
import type { LessonRowsProps } from './types';

export default function LessonRows({ lessons }: LessonRowsProps) {
  if (lessons.length === 0) {
    return null;
  }
  return (
    <ContentRows label={adminLocales.LESSON}>
      {sortByPosition(lessons).map(({ id, isPublished, content }) => (
        <ContentRow
          key={id}
          to={generatePath(SitePath.AdminLesson, { lessonId: id })}
          name={`${content.position}. ${adminLocales.nameLesson(content.title)}`}
          isPublished={isPublished}
        />
      ))}
    </ContentRows>
  );
}
