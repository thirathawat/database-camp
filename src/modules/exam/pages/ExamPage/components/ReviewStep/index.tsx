import Button from 'common/components/Button';
import Panel from 'common/components/Panel';
import { LOADING } from 'common/locales';
import { ExamKind } from 'modules/api/constants';
import ReviewList from 'modules/exam/pages/ExamPage/components/ReviewList';
import SendProblem from 'modules/exam/pages/ExamPage/components/SendProblem';
import SubmitConfirmation from 'modules/exam/pages/ExamPage/components/SubmitConfirmation';
import { PLACEMENT_FINAL } from 'modules/exam/pages/ExamPage/locales';
import focusTitle from 'modules/exam/pages/ExamPage/utils/focusTitle';
import { AnswerStatus } from 'modules/exercise/constants';
import useSubmitGuard from './hooks/useSubmitGuard';
import * as locales from './locales';
import styles from './styles.module.css';
import type { ReviewStepProps } from './types';

export default function ReviewStep(props: ReviewStepProps) {
  const { checked, kind, isSending, shouldFocus, problem } = props;
  const { isReloadFailed, isReloading, onOpenQuestion, onSubmit, onReload } =
    props;
  const incomplete = checked.filter(
    ({ status }) => status !== AnswerStatus.Complete,
  );
  const refused = checked.find(({ status }) => status === AnswerStatus.Unfit);
  const [first] = checked;
  // Answers sent to the exam that is being replaced would be lost unsaid.
  const reloadingLabel = isReloading ? LOADING : undefined;

  const { isBlocked, isConfirming, submit, sendAgain, confirm, cancel } =
    useSubmitGuard({
      refusedNumber: refused?.number,
      needsConfirmation: kind === ExamKind.Placement || incomplete.length > 0,
      onSubmit,
    });

  const handleSeeAnswers = () => {
    if (first) {
      onOpenQuestion(first.question.id);
    }
  };

  return (
    <Panel className={styles.review}>
      <h2 ref={shouldFocus ? focusTitle : undefined} tabIndex={-1}>
        {locales.TITLE}
      </h2>
      {kind === ExamKind.Placement && <p>{PLACEMENT_FINAL}</p>}
      <ReviewList checked={incomplete} onOpenQuestion={onOpenQuestion} />
      {isBlocked && refused && (
        <p className={styles.blocked} role="alert">
          {locales.fixFirst(refused.number)}
        </p>
      )}
      <div className={styles.actions}>
        <Button
          workingLabel={isSending ? locales.SENDING : reloadingLabel}
          onClick={submit}
        >
          {locales.SUBMIT}
        </Button>
        <Button variant="soft" onClick={handleSeeAnswers}>
          {locales.SEE_ANSWERS}
        </Button>
      </div>
      {problem && (
        <SendProblem
          problem={problem}
          checked={checked}
          isSending={isSending}
          isReloadFailed={isReloadFailed}
          isReloading={isReloading}
          onRetry={sendAgain}
          onOpenQuestion={onOpenQuestion}
          onReload={onReload}
        />
      )}
      {isConfirming && (
        <SubmitConfirmation
          kind={kind}
          incompleteCount={incomplete.length}
          onConfirm={confirm}
          onClose={cancel}
        />
      )}
    </Panel>
  );
}
