import { useEffect, useId, useRef, useState, type SubmitEvent } from 'react';
import Button from 'common/components/Button';
import Character from 'common/components/Character';
import Panel from 'common/components/Panel';
import ResultPanel from 'common/components/ResultPanel';
import { ResultKind } from 'common/components/ResultPanel/constants';
import focusInView from 'common/utils/focusInView';
import { ExerciseKind } from 'modules/api/constants';
import type { Answer } from 'modules/api/types';
import ExerciseField from 'modules/exercise/components/ExerciseField';
import checkAnswer from 'modules/exercise/utils/checkAnswer';
import createAnswer from 'modules/exercise/utils/createAnswer';
import focusProblem from 'modules/exercise/utils/focusProblem';
import { SOLUTION_OPTION_ID, TRIAL_EXERCISE } from './constants';
import { CHECK_ANSWER, QUESTION, RIGHT, TRIAL_NOTE, WRONG } from './locales';
import styles from './styles.module.css';
import type { TrialFeedback } from './types';

/** One exercise to try without an account. It is graded here and not sent. */
export default function TrialExercise() {
  const fieldId = useId();
  const titleId = useId();
  const resultRef = useRef<HTMLParagraphElement>(null);
  const [answer, setAnswer] = useState(() =>
    createAnswer({ exercise: TRIAL_EXERCISE }),
  );
  const [feedback, setFeedback] = useState<TrialFeedback>();

  useEffect(() => {
    if (feedback?.kind === ResultKind.Right) {
      focusInView(resultRef.current);
    }
  }, [feedback]);

  const handleAnswerChange = (next: Answer) => {
    setAnswer(next);
    setFeedback(undefined);
  };

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    const [problem] = checkAnswer({
      exercise: TRIAL_EXERCISE,
      answer,
    }).problems;
    if (problem) {
      setFeedback({ kind: ResultKind.Ungraded, message: problem.message });
      focusProblem({ id: fieldId, problem });
      return;
    }
    const isRight =
      answer.kind === ExerciseKind.MultipleChoice &&
      answer.optionIds.includes(SOLUTION_OPTION_ID);
    setFeedback(
      isRight
        ? { kind: ResultKind.Right, message: RIGHT }
        : { kind: ResultKind.Wrong, message: WRONG },
    );
  };

  return (
    <div className={styles.trial}>
      <Character className={styles.peek} mood="smile" />
      <Panel aria-labelledby={titleId}>
        <form className={styles.form} onSubmit={handleSubmit}>
          <p className={styles.note}>{TRIAL_NOTE}</p>
          <h2 id={titleId}>{QUESTION}</h2>
          <ExerciseField
            id={fieldId}
            exercise={TRIAL_EXERCISE}
            answer={answer}
            onAnswerChange={handleAnswerChange}
          />
          <Button type="submit">{CHECK_ANSWER}</Button>
          <div className={styles.feedback} role="status">
            {feedback && (
              <ResultPanel kind={feedback.kind} ref={resultRef}>
                {feedback.message}
              </ResultPanel>
            )}
          </div>
        </form>
      </Panel>
    </div>
  );
}
