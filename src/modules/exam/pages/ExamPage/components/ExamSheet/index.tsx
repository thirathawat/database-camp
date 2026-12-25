import { Link } from 'react-router';
import { RefusalCode } from 'modules/api/constants';
import type { Answer } from 'modules/api/types';
import { ExamStage } from 'modules/exam/constants';
import ClosedExam from 'modules/exam/pages/ExamPage/components/ClosedExam';
import ExamIntro from 'modules/exam/pages/ExamPage/components/ExamIntro';
import QuestionStep from 'modules/exam/pages/ExamPage/components/QuestionStep';
import ReviewStep from 'modules/exam/pages/ExamPage/components/ReviewStep';
import focusTitle from 'modules/exam/pages/ExamPage/utils/focusTitle';
import checkQuestions from 'modules/exam/utils/checkQuestions';
import { SitePath } from 'modules/root/paths';
import useExamDraft from './hooks/useExamDraft';
import useSubmitExam from './hooks/useSubmitExam';
import { LEAVE } from './locales';
import styles from './styles.module.css';
import type { ExamSheetProps } from './types';

export default function ExamSheet({
  exam,
  learnerId,
  isReloadFailed,
  isReloading,
  onReload,
  shouldFocusTitle,
}: ExamSheetProps) {
  const { draft, shouldFocus, changeDraft, moveTo } = useExamDraft({
    exam,
    learnerId,
  });
  const { answers, attemptId, place } = draft;
  const checked = checkQuestions({ questions: exam.questions, answers });
  const { isSending, problem, submit } = useSubmitExam({
    exam,
    learnerId,
    checked,
    attemptId,
    changeDraft,
  });
  const isAnswering = place.stage !== ExamStage.Intro;
  const index =
    place.stage === ExamStage.Question
      ? checked.findIndex(({ question }) => question.id === place.questionId)
      : -1;
  const current = checked[index];

  const openQuestion = (questionId: string) =>
    moveTo({ stage: ExamStage.Question, questionId });
  const openReview = () => moveTo({ stage: ExamStage.Review });
  const handleStart = () => {
    const [first] = exam.questions;
    if (first) {
      openQuestion(first.id);
    }
  };
  const handleAnswerChange = (answer: Answer) => {
    if (current) {
      changeDraft({ answers: { ...answers, [current.question.id]: answer } });
    }
  };

  if (
    problem?.code === RefusalCode.ExamClosed ||
    problem?.code === RefusalCode.NotFound
  ) {
    return <ClosedExam learnerId={learnerId} examId={exam.id} wasRefused />;
  }
  return (
    <div
      className={styles.sheet}
      data-hides-navigation={isAnswering || undefined}
    >
      {isAnswering && (
        <Link className={styles.leave} to={SitePath.Exams}>
          {LEAVE}
        </Link>
      )}
      <h1 ref={shouldFocusTitle ? focusTitle : undefined} tabIndex={-1}>
        {exam.title}
      </h1>
      {!isAnswering && <ExamIntro exam={exam} onStart={handleStart} />}
      {current && (
        <QuestionStep
          // Another revision mounts it anew, so that it takes the focus.
          key={`${exam.revision}/${current.question.id}`}
          checked={current}
          questionCount={checked.length}
          previousId={checked[index - 1]?.question.id}
          nextId={checked[index + 1]?.question.id}
          shouldFocus={shouldFocus}
          isDisabled={isSending}
          onAnswerChange={handleAnswerChange}
          onOpenQuestion={openQuestion}
          onReview={openReview}
        />
      )}
      {place.stage === ExamStage.Review && (
        <ReviewStep
          key={exam.revision}
          checked={checked}
          kind={exam.kind}
          isSending={isSending}
          shouldFocus={shouldFocus}
          problem={problem}
          isReloadFailed={isReloadFailed}
          isReloading={isReloading}
          onOpenQuestion={openQuestion}
          onSubmit={submit}
          onReload={onReload}
        />
      )}
    </div>
  );
}
