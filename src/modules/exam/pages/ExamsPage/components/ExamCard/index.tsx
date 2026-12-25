import { CircleCheck } from 'lucide-react';
import { generatePath } from 'react-router';
import ButtonLink from 'common/components/ButtonLink';
import { PASSED } from 'modules/course/locales';
import { SitePath } from 'modules/root/paths';
import * as locales from './locales';
import { KIND_LABEL_MAPPER } from './mappers';
import styles from './styles.module.css';
import type { ExamCardProps } from './types';

export default function ExamCard({ exam }: ExamCardProps) {
  const action = exam.isPassed ? locales.TAKE_AGAIN : locales.TAKE;

  return (
    <li className={styles.card}>
      <p className={styles.kind}>{KIND_LABEL_MAPPER[exam.kind]}</p>
      <h3>{exam.title}</h3>
      <p>{locales.questionCount(exam.questionCount)}</p>
      {exam.isPassed && (
        <p className={styles.passed}>
          <CircleCheck aria-hidden="true" />
          {PASSED}
        </p>
      )}
      <ButtonLink
        className={styles.take}
        variant="soft"
        to={generatePath(SitePath.Exam, { examId: exam.id })}
        aria-label={`${action} ${exam.title}`}
      >
        {action}
      </ButtonLink>
    </li>
  );
}
