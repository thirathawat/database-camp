import { useId, useRef } from 'react';
import Button from 'common/components/Button';
import { ExerciseKind } from 'modules/api/constants';
import type { Answer } from 'modules/api/types';
import { RequestKind } from 'modules/course/constants';
import AnswerFeedback from 'modules/course/pages/ActivityPage/components/AnswerFeedback';
import useAnswerSubmission from 'modules/course/pages/ActivityPage/hooks/useAnswerSubmission';
import useDraftAnswer from 'modules/course/pages/ActivityPage/hooks/useDraftAnswer';
import { SEND_ANSWER } from 'modules/course/pages/ActivityPage/locales';
import ExerciseField from 'modules/exercise/components/ExerciseField';
import { WORKING_LABEL_MAPPER } from './mappers';
import styles from './styles.module.css';
import type { AnswerFormProps } from './types';

/** The exercise of an activity, its answer and sending it. */
export default function AnswerForm({
  lessonId,
  activity,
  requests,
  onRight,
  onRefusal,
  onNewAnswer,
  submission,
}: AnswerFormProps) {
  const fieldId = useId();
  const formRef = useRef<HTMLDivElement>(null);
  const { exercise } = activity;
  const [answer, setAnswer] = useDraftAnswer({
    exercise,
    submissionId: submission?.id,
  });
  const { feedback, submit, clearFeedback } = useAnswerSubmission({
    activityId: activity.id,
    exercise,
    fieldId,
    requests,
    onRight,
    onRefusal,
  });
  const { pendingKind } = requests;

  const handleAnswerChange = (next: Answer) => {
    onNewAnswer();
    clearFeedback();
    setAnswer(next);
  };
  const handleSendClick = () => {
    onNewAnswer();
    void submit(answer);
  };

  return (
    <div className={styles.form} ref={formRef}>
      <ExerciseField
        id={fieldId}
        exercise={exercise}
        answer={answer}
        onAnswerChange={handleAnswerChange}
        submission={submission}
        disabled={pendingKind === RequestKind.Answer}
      />
      <div className={styles.send}>
        <Button
          workingLabel={pendingKind && WORKING_LABEL_MAPPER[pendingKind]}
          onClick={handleSendClick}
        >
          {SEND_ANSWER}
        </Button>
        <AnswerFeedback
          lessonId={lessonId}
          feedback={feedback}
          formRef={formRef}
          diagramActivityId={
            exercise.kind === ExerciseKind.PeerReview
              ? exercise.diagramActivityId
              : undefined
          }
        />
      </div>
    </div>
  );
}
