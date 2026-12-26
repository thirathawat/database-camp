import { useState } from 'react';
import FailedStatus from 'common/components/FailedStatus';
import Markdown from 'common/components/Markdown';
import Panel from 'common/components/Panel';
import hiddenStyles from 'common/styles/visuallyHidden.module.css';
import { ExerciseKind, RefusalCode } from 'modules/api/constants';
import type { Problem } from 'modules/api/types';
import LessonHeader from 'modules/course/components/LessonHeader';
import LessonNextStep from 'modules/course/components/LessonNextStep';
import { RequestKind } from 'modules/course/constants';
import AnswerForm from 'modules/course/pages/ActivityPage/components/AnswerForm';
import EditedExerciseNotice from 'modules/course/pages/ActivityPage/components/EditedExerciseNotice';
import HintList from 'modules/course/pages/ActivityPage/components/HintList';
import ReviewForm from 'modules/course/pages/ActivityPage/components/ReviewForm';
import StoryPanel from 'modules/course/pages/ActivityPage/components/StoryPanel';
import { STALE_LESSON_CODES } from 'modules/course/pages/ActivityPage/constants';
import useRefusedAnswer from 'modules/course/pages/ActivityPage/hooks/useRefusedAnswer';
import * as locales from 'modules/course/pages/ActivityPage/locales';
import StoryDialogButton from 'modules/exercise/components/StoryDialogButton';
import styles from './styles.module.css';
import type { ActivityViewProps } from './types';

/** One activity of a lesson: its story, its exercise and its hints. */
export default function ActivityView({
  lesson,
  activity,
  requests,
  onReload,
  onActivityGone,
  reloadProblem,
  isReloading,
}: ActivityViewProps) {
  const [isAnsweredRight, setAnsweredRight] = useState(false);
  const { exercise, story } = activity;
  const { isRefusedFormGone, rememberRefusal, forgetRefusal, handleNewAnswer } =
    useRefusedAnswer(exercise);
  const isCompleted = activity.isCompleted || isAnsweredRight;
  const activities = lesson.activities.map((each) =>
    each.id === activity.id ? { ...each, isCompleted } : each,
  );

  const handleRight = () => {
    setAnsweredRight(true);
    forgetRefusal();
  };
  const handleRefusal = (requestKind: RequestKind, code: Problem['code']) => {
    if (code === RefusalCode.NotFound) {
      onActivityGone(requestKind);
    }
    if (STALE_LESSON_CODES.includes(code)) {
      if (requestKind === RequestKind.Answer) {
        rememberRefusal();
      }
      onReload();
    }
  };
  const handleAnswerRefusal = (code: Problem['code']) =>
    handleRefusal(RequestKind.Answer, code);
  const handleHintRefusal = (code: Problem['code']) =>
    handleRefusal(RequestKind.Hint, code);
  const formProps = {
    lessonId: lesson.id,
    activity,
    requests,
    onRight: handleRight,
    onRefusal: handleAnswerRefusal,
    onNewAnswer: handleNewAnswer,
  };

  return (
    <>
      <LessonHeader
        title={activity.title}
        eyebrow={lesson.title}
        lessonId={lesson.id}
        activities={activities}
        currentActivityId={activity.id}
      />
      <div className={story ? styles.columns : styles.single}>
        {story && <StoryPanel story={story} />}
        <div className={styles.work}>
          <Panel className={styles.question}>
            {reloadProblem && (
              <FailedStatus
                message={locales.RELOADING_FAILED}
                onRetry={onReload}
                isRetrying={isReloading}
              />
            )}
            <h2 className={hiddenStyles.visuallyHidden}>{locales.QUESTION}</h2>
            <Markdown className={styles.prompt}>{activity.prompt}</Markdown>
            {story && <StoryDialogButton story={story} />}
            <EditedExerciseNotice isShown={isRefusedFormGone} />
            {exercise.kind === ExerciseKind.PeerReview ? (
              <ReviewForm
                {...formProps}
                diagramActivityId={exercise.diagramActivityId}
                onReload={onReload}
                isReloading={isReloading}
              />
            ) : (
              <AnswerForm {...formProps} />
            )}
            {isCompleted && (
              <LessonNextStep
                lessonId={lesson.id}
                activities={activities}
                afterActivityId={activity.id}
              />
            )}
          </Panel>
          <HintList
            activityId={activity.id}
            hints={activity.hints}
            requests={requests}
            onRefusal={handleHintRefusal}
          />
        </div>
      </div>
    </>
  );
}
