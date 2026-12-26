import { Fragment, useState, type SubmitEvent } from 'react';
import { generatePath, useNavigate, useParams } from 'react-router';
import Panel from 'common/components/Panel';
import DeletePartPanel from 'modules/admin/components/DeletePartPanel';
import ExerciseEditor from 'modules/admin/components/ExerciseEditor';
import SaveSection from 'modules/admin/components/SaveSection';
import useExamEditing from 'modules/admin/hooks/useExamEditing';
import useLinkedField from 'modules/admin/hooks/useLinkedField';
import * as adminLocales from 'modules/admin/locales';
import formStyles from 'modules/admin/styles/form.module.css';
import pageStyles from 'modules/admin/styles/page.module.css';
import type { AuthoredExercise, ExamQuestion } from 'modules/admin/types';
import { ExamKind } from 'modules/api/constants';
import { SitePath } from 'modules/root/paths';
import QuestionFields from './components/QuestionFields';
import * as locales from './locales';

/** One question of the exam that is being edited, in the same draft. */
export default function ExamQuestionPage() {
  const { questionId } = useParams<'questionId'>();
  const { editor, topics, errorOf } = useExamEditing();
  const navigate = useNavigate();
  // This page stays until the router has left it.
  const [isDeleted, setDeleted] = useState(false);
  useLinkedField();
  const { saved, draft, setDraft } = editor;
  const index = draft.questions.findIndex(({ id }) => id === questionId);
  const question = draft.questions[index];

  if (!question) {
    return isDeleted ? null : <h1>{locales.NOT_FOUND}</h1>;
  }
  const path = `questions[${index}]`;
  const name = adminLocales.questionAt(index + 1);

  const handleChange = (next: ExamQuestion) => {
    setDraft({ ...draft, questions: draft.questions.with(index, next) });
  };
  const handleExerciseChange = (exercise: AuthoredExercise) => {
    handleChange({ ...question, exercise });
  };
  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    void editor.save();
  };
  const handleDelete = () => {
    setDeleted(true);
    setDraft({ ...draft, questions: draft.questions.toSpliced(index, 1) });
    void navigate(generatePath(SitePath.AdminExam, { examId: saved.id }));
  };

  return (
    <Fragment key={questionId}>
      <h1>{name}</h1>
      {saved.isPublished && <p>{adminLocales.EXAM_LIVE_NOTE}</p>}
      <form className={pageStyles.sections} noValidate onSubmit={handleSubmit}>
        <Panel className={formStyles.form}>
          <h2>{locales.TASK}</h2>
          <QuestionFields
            path={path}
            value={question}
            topics={draft.kind === ExamKind.Placement ? topics : undefined}
            onChange={handleChange}
            errorOf={errorOf}
          />
        </Panel>
        <Panel className={formStyles.form}>
          <h2>{locales.EXERCISE}</h2>
          <ExerciseEditor
            path={`${path}.exercise`}
            value={question.exercise}
            onChange={handleExerciseChange}
            errorOf={errorOf}
          />
        </Panel>
        <SaveSection editor={editor} isSticky />
      </form>
      <DeletePartPanel
        kind={adminLocales.QUESTION}
        name={name}
        collection={editor.collection}
        onDelete={handleDelete}
      />
    </Fragment>
  );
}
