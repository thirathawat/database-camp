import { FileText } from 'lucide-react';
import { generatePath } from 'react-router';
import * as adminLocales from 'modules/admin/locales';
import ContentRow from 'modules/admin/pages/ContentPage/components/ContentRow';
import ContentRows from 'modules/admin/pages/ContentPage/components/ContentRows';
import compareTexts from 'modules/admin/utils/compareTexts';
import { ExamKind } from 'modules/api/constants';
import { SitePath } from 'modules/root/paths';
import type { ExamRowsProps } from './types';

/** Exams in the order in which learners meet them, then by title. */
export default function ExamRows({ exams }: ExamRowsProps) {
  if (exams.length === 0) {
    return null;
  }
  const sorted = exams.toSorted(
    (a, b) =>
      findPlace(a.content.kind) - findPlace(b.content.kind) ||
      compareTexts(a.content.title, b.content.title) ||
      compareTexts(a.id, b.id),
  );

  return (
    <ContentRows label={adminLocales.EXAM}>
      {sorted.map(({ id, isPublished, content }) => (
        <ContentRow
          key={id}
          to={generatePath(SitePath.AdminExam, { examId: id })}
          Icon={FileText}
          name={adminLocales.nameExam(content.title)}
          isPublished={isPublished}
        />
      ))}
    </ContentRows>
  );
}

/** A kind that is not known comes last. */
function findPlace(kind: string) {
  const kinds: string[] = Object.values(ExamKind);
  return kinds.includes(kind) ? kinds.indexOf(kind) : kinds.length;
}
