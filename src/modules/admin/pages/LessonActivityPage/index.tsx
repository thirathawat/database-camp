import { Fragment, useState, type SubmitEvent } from 'react';
import { generatePath, useNavigate, useParams } from 'react-router';
import Panel from 'common/components/Panel';
import DeletePartPanel from 'modules/admin/components/DeletePartPanel';
import ExerciseEditor from 'modules/admin/components/ExerciseEditor';
import SaveSection from 'modules/admin/components/SaveSection';
import useLessonEditing from 'modules/admin/hooks/useLessonEditing';
import useLinkedField from 'modules/admin/hooks/useLinkedField';
import * as adminLocales from 'modules/admin/locales';
import formStyles from 'modules/admin/styles/form.module.css';
import pageStyles from 'modules/admin/styles/page.module.css';
import type {
  AuthoredExercise,
  LessonActivity,
  LessonHint,
} from 'modules/admin/types';
import { SitePath } from 'modules/root/paths';
import ActivityFields from './components/ActivityFields';
import HintList from './components/HintList';
import * as locales from './locales';

/** One activity of the lesson that is being edited, in the same draft. */
export default function LessonActivityPage() {
  const { activityId } = useParams<'activityId'>();
  const { editor, errorOf } = useLessonEditing();
  const navigate = useNavigate();
  // The page of the lesson may still have to load.
  const [isDeleted, setDeleted] = useState(false);
  useLinkedField();
  const { saved, draft, setDraft } = editor;
  const index = draft.activities.findIndex(({ id }) => id === activityId);
  const activity = draft.activities[index];

  if (!activity) {
    return isDeleted ? null : <h1>{locales.NOT_FOUND}</h1>;
  }
  const path = `activities[${index}]`;
  const savedTitle = saved.content.activities.find(
    ({ id }) => id === activityId,
  )?.title;

  const handleChange = (next: LessonActivity) => {
    setDraft({ ...draft, activities: draft.activities.with(index, next) });
  };
  const handleExerciseChange = (exercise: AuthoredExercise) => {
    handleChange({ ...activity, exercise });
  };
  const handleHintsChange = (hints: LessonHint[]) => {
    handleChange({ ...activity, hints });
  };
  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    void editor.save();
  };
  const handleDelete = () => {
    setDeleted(true);
    setDraft({ ...draft, activities: draft.activities.toSpliced(index, 1) });
    void navigate(generatePath(SitePath.AdminLesson, { lessonId: saved.id }));
  };

  return (
    <Fragment key={activityId}>
      <h1>{savedTitle?.trim() || locales.NEW}</h1>
      <form className={pageStyles.sections} noValidate onSubmit={handleSubmit}>
        <Panel className={formStyles.form}>
          <h2>{locales.TASK}</h2>
          <ActivityFields
            path={path}
            value={activity}
            onChange={handleChange}
            errorOf={errorOf}
          />
        </Panel>
        <Panel className={formStyles.form}>
          <h2>{locales.EXERCISE}</h2>
          <ExerciseEditor
            path={`${path}.exercise`}
            value={activity.exercise}
            onChange={handleExerciseChange}
            errorOf={errorOf}
            earlierActivities={draft.activities.slice(0, index)}
          />
        </Panel>
        <Panel className={formStyles.form}>
          <h2>{locales.HINTS}</h2>
          <HintList
            path={`${path}.hints`}
            hints={activity.hints}
            onChange={handleHintsChange}
            errorOf={errorOf}
          />
        </Panel>
        <SaveSection editor={editor} isSticky />
      </form>
      <DeletePartPanel
        kind={adminLocales.ACTIVITY}
        name={adminLocales.nameActivity(activity.title)}
        collection={editor.collection}
        onDelete={handleDelete}
      />
    </Fragment>
  );
}
