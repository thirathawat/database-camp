import { useState } from 'react';
import { generatePath, Navigate, Outlet, useMatch } from 'react-router';
import BackLink from 'common/components/BackLink';
import LeaveGuard from 'modules/admin/components/LeaveGuard';
import ProblemSummary from 'modules/admin/components/ProblemSummary';
import useDocumentEditor from 'modules/admin/hooks/useDocumentEditor';
import type { LessonEditing } from 'modules/admin/hooks/useLessonEditing/types';
import * as adminLocales from 'modules/admin/locales';
import pageStyles from 'modules/admin/styles/page.module.css';
import type { ContentPageState, ErrorOf } from 'modules/admin/types';
import describeProblem from 'modules/admin/utils/describeProblem';
import parsePath from 'modules/admin/utils/parsePath';
import { ContentCollection } from 'modules/api/constants';
import { SitePath } from 'modules/root/paths';
import * as locales from './locales';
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
  const [isDeleted, setDeleted] = useState(false);
  const isOnLesson = useMatch(SitePath.AdminLesson) !== null;
  const lessonPath = generatePath(SitePath.AdminLesson, {
    lessonId: lesson.id,
  });

  const errorOf: ErrorOf = (path) => {
    const problem = editor.problems.find((other) => other.path === path);
    return problem && describeProblem(problem).message;
  };
  const toPage = (path: string) => {
    const [list, index] = parsePath(path);
    const activity =
      list === 'activities' && editor.draft.activities[Number(index)];
    return activity
      ? generatePath(SitePath.AdminActivity, {
          lessonId: lesson.id,
          activityId: activity.id,
        })
      : lessonPath;
  };
  const handleDelete = () => setDeleted(true);

  if (isDeleted) {
    const state: ContentPageState = {
      notice: adminLocales.deleted(
        adminLocales.LESSON,
        adminLocales.nameLesson(editor.saved.content.title),
      ),
    };
    return <Navigate to={SitePath.Admin} state={state} replace />;
  }
  const editing: LessonEditing = {
    editor,
    topics,
    otherLessons,
    errorOf,
    onDelete: handleDelete,
  };
  return (
    <div className={pageStyles.page}>
      <LeaveGuard isActive={editor.hasChanges} scope={lessonPath} />
      {isOnLesson ? (
        <BackLink to={SitePath.Admin}>{adminLocales.BACK_TO_CONTENT}</BackLink>
      ) : (
        <BackLink to={lessonPath}>{locales.BACK_TO_LESSON}</BackLink>
      )}
      <ProblemSummary editor={editor} toPage={toPage} />
      <Outlet context={editing} />
    </div>
  );
}
