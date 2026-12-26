import { generatePath, Outlet } from 'react-router';
import BackLink from 'common/components/BackLink';
import LeaveGuard from 'modules/admin/components/LeaveGuard';
import ProblemSummary from 'modules/admin/components/ProblemSummary';
import useDocumentEditor from 'modules/admin/hooks/useDocumentEditor';
import type { LessonEditing } from 'modules/admin/hooks/useLessonEditing/types';
import * as adminLocales from 'modules/admin/locales';
import pageStyles from 'modules/admin/styles/page.module.css';
import describeProblem from 'modules/admin/utils/describeProblem';
import { ContentCollection } from 'modules/api/constants';
import { SitePath } from 'modules/root/paths';
import type { LessonEditorProps } from './types';

/** Holds the draft of a lesson while its pages are opened one after another. */
export default function LessonEditor({
  lesson,
  topics,
  otherLessons,
}: LessonEditorProps) {
  const editor = useDocumentEditor({
    collection: ContentCollection.Lessons,
    document: lesson,
  });
  const errorOf = (path: string) => {
    const problem = editor.problems.find((other) => other.path === path);
    return problem && describeProblem(problem).message;
  };
  const editing: LessonEditing = { editor, topics, otherLessons, errorOf };

  return (
    <div className={pageStyles.page}>
      <LeaveGuard
        isActive={editor.hasChanges}
        scope={generatePath(SitePath.AdminLesson, { lessonId: lesson.id })}
      />
      <BackLink to={SitePath.Admin}>{adminLocales.BACK_TO_CONTENT}</BackLink>
      <ProblemSummary
        problems={editor.problems}
        refusalCount={editor.refusalCount}
      />
      <Outlet context={editing} />
    </div>
  );
}
