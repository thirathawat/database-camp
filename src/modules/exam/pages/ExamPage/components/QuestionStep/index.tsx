import { useEffectEvent, useId, useLayoutEffect, useRef } from 'react';
import Markdown from 'common/components/Markdown';
import Panel from 'common/components/Panel';
import focusInView from 'common/utils/focusInView';
import QuestionNavigation from 'modules/exam/pages/ExamPage/components/QuestionNavigation';
import { ELEMENT_ID } from 'modules/exam/pages/ExamPage/keys';
import ExerciseField from 'modules/exercise/components/ExerciseField';
import StoryDialogButton from 'modules/exercise/components/StoryDialogButton';
import { AnswerStatus } from 'modules/exercise/constants';
import { STORY } from 'modules/exercise/locales';
import focusProblem from 'modules/exercise/utils/focusProblem';
import * as locales from './locales';
import styles from './styles.module.css';
import type { QuestionStepProps } from './types';

export default function QuestionStep({
  checked,
  questionCount,
  shouldFocus,
  isDisabled,
  onAnswerChange,
  ...navigation
}: QuestionStepProps) {
  const { question, number, answer, status, problem } = checked;
  const refusal = status === AnswerStatus.Unfit ? problem : undefined;
  const stepRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const storyTitleId = useId();
  const fieldId = ELEMENT_ID.question(number);

  const focusArrival = useEffectEvent(() => {
    // As with `takeLostFocus`, a learner who moved on stays where they are. A
    // move they asked for takes the pressed button away with the last question.
    if (!shouldFocus || !document.activeElement?.contains(stepRef.current)) {
      return;
    }
    if (refusal) {
      focusProblem({ id: fieldId, problem: refusal });
      return;
    }
    focusInView(headingRef.current);
  });
  useLayoutEffect(() => focusArrival(), []);

  return (
    <div className={styles.step} ref={stepRef}>
      <h2 ref={headingRef} tabIndex={-1}>
        {locales.questionOf({ number, count: questionCount })}
      </h2>
      <div className={question.story ? styles.beside : styles.alone}>
        {question.story && (
          <Panel className={styles.story} variant="story">
            <h3 id={storyTitleId}>{STORY}</h3>
            <div
              className={styles.storyText}
              role="region"
              aria-labelledby={storyTitleId}
              tabIndex={0}
            >
              <Markdown>{question.story}</Markdown>
            </div>
          </Panel>
        )}
        <Panel className={styles.work}>
          <Markdown>{question.prompt}</Markdown>
          {question.story && <StoryDialogButton story={question.story} />}
          <ExerciseField
            id={fieldId}
            exercise={question.exercise}
            answer={answer}
            disabled={isDisabled}
            onAnswerChange={onAnswerChange}
          />
          <p className={styles.refusal} role="status">
            {refusal?.message}
          </p>
          <QuestionNavigation {...navigation} />
        </Panel>
      </div>
    </div>
  );
}
