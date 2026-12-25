import { generatePath, Link } from 'react-router';
import Panel from 'common/components/Panel';
import { ExamKind } from 'modules/api/constants';
import { SitePath } from 'modules/root/paths';
import * as locales from './locales';
import styles from './styles.module.css';
import type { FinalExamRequirementsProps } from './types';

/** What opens the final exam, while it is closed. */
export default function FinalExamRequirements({
  exams,
}: FinalExamRequirementsProps) {
  const final = exams.find(
    ({ kind, isOpen }) => kind === ExamKind.Final && !isOpen,
  );
  if (!final) {
    return null;
  }
  const missing = exams.filter(
    ({ kind, isPassed }) => kind === ExamKind.Topic && !isPassed,
  );

  return (
    <Panel className={styles.panel}>
      <h2>{final.title}</h2>
      {missing.length === 0 ? (
        <p>{locales.NO_TOPIC_EXAM}</p>
      ) : (
        <>
          <p>{locales.MISSING}</p>
          <ul className={styles.missing}>
            {missing.map((exam) => (
              <li key={exam.id}>
                <Link to={generatePath(SitePath.Exam, { examId: exam.id })}>
                  {exam.title}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </Panel>
  );
}
