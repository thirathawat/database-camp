import { generatePath, Link } from 'react-router';
import ButtonLink from 'common/components/ButtonLink';
import { ExamKind, SessionStatus } from 'modules/api/constants';
import { useSessionContext } from 'modules/api/contexts/SessionContext';
import NextStepButton from 'modules/course/components/NextStepButton';
import CourseNextStep from 'modules/exam/pages/ResultPage/components/CourseNextStep';
import type { ResultProps } from 'modules/exam/pages/ResultPage/types';
import { SitePath } from 'modules/root/paths';
import { GO_TO_COURSE } from 'modules/course/locales';
import * as locales from './locales';
import styles from './styles.module.css';

export default function ResultActions({ attempt }: ResultProps) {
  const session = useSessionContext();
  const { kind, isPassed, examId } = attempt;
  const examPath = generatePath(SitePath.Exam, { examId });

  if (kind !== ExamKind.Final) {
    return (
      <div className={styles.actions}>
        <CourseNextStep attempt={attempt} />
        {kind === ExamKind.Topic && !isPassed && (
          <ButtonLink variant="soft" to={examPath}>
            {locales.TAKE_AGAIN}
          </ButtonLink>
        )}
      </div>
    );
  }
  if (!isPassed) {
    return (
      <div className={styles.actions}>
        <NextStepButton to={examPath}>{locales.TAKE_AGAIN}</NextStepButton>
        <Link className={styles.plain} to={SitePath.Course}>
          {GO_TO_COURSE}
        </Link>
      </div>
    );
  }
  return (
    session.status === SessionStatus.SignedIn && (
      <div className={styles.actions}>
        <NextStepButton
          to={generatePath(SitePath.Profile, { learnerId: session.account.id })}
        >
          {locales.SEE_BADGE}
        </NextStepButton>
      </div>
    )
  );
}
