import { useState } from 'react';
import { generatePath, Outlet, useMatch } from 'react-router';
import BackLink from 'common/components/BackLink';
import DeletedRedirect from 'modules/admin/components/DeletedRedirect';
import LeaveGuard from 'modules/admin/components/LeaveGuard';
import ProblemSummary from 'modules/admin/components/ProblemSummary';
import useDocumentEditor from 'modules/admin/hooks/useDocumentEditor';
import type { ExamEditing } from 'modules/admin/hooks/useExamEditing/types';
import * as adminLocales from 'modules/admin/locales';
import pageStyles from 'modules/admin/styles/page.module.css';
import createErrorOf from 'modules/admin/utils/createErrorOf';
import parsePath from 'modules/admin/utils/parsePath';
import { ContentCollection } from 'modules/api/constants';
import { SitePath } from 'modules/root/paths';
import * as locales from './locales';
import type { ExamEditorProps } from './types';

/** Holds the draft of an exam while its pages are opened one after another. */
export default function ExamEditor({ exam, topics }: ExamEditorProps) {
  const editor = useDocumentEditor({
    collection: ContentCollection.Exams,
    document: exam,
  });
  const [isDeleted, setDeleted] = useState(false);
  const [wasPublished, setWasPublished] = useState(exam.isPublished);
  const isOnExam = useMatch(SitePath.AdminExam) !== null;
  const examPath = generatePath(SitePath.AdminExam, { examId: exam.id });

  if (editor.saved.isPublished && !wasPublished) {
    setWasPublished(true);
  }

  const toPage = (path: string) => {
    const [list, index] = parsePath(path);
    const question =
      list === 'questions' && editor.draft.questions[Number(index)];
    return question
      ? generatePath(SitePath.AdminQuestion, {
          examId: exam.id,
          questionId: question.id,
        })
      : examPath;
  };
  const handleDelete = () => setDeleted(true);

  if (isDeleted) {
    return (
      <DeletedRedirect
        collection={editor.collection}
        title={editor.saved.content.title}
      />
    );
  }
  const editing: ExamEditing = {
    editor,
    topics,
    wasPublished,
    errorOf: createErrorOf(editor.problems),
    onDelete: handleDelete,
  };
  return (
    <div className={pageStyles.page}>
      <LeaveGuard isActive={editor.hasChanges} scope={examPath} />
      {isOnExam ? (
        <BackLink to={SitePath.Admin}>{adminLocales.BACK_TO_CONTENT}</BackLink>
      ) : (
        <BackLink to={examPath}>{locales.BACK_TO_EXAM}</BackLink>
      )}
      <ProblemSummary editor={editor} toPage={toPage} />
      <Outlet context={editing} />
    </div>
  );
}
