import { Circle, CircleCheck } from 'lucide-react';
import { generatePath, Link } from 'react-router';
import hiddenStyles from 'common/styles/visuallyHidden.module.css';
import { NOT_PASSED, PASSED } from 'modules/course/locales';
import { TOPIC_EXAM } from 'modules/course/pages/CoursePage/locales';
import { SitePath } from 'modules/root/paths';
import styles from './styles.module.css';
import type { TopicExamLinkProps } from './types';

/** The way to the exam of a topic, with whether it is passed. */
export default function TopicExamLink({
  exam,
  topicTitle,
}: TopicExamLinkProps) {
  const Icon = exam.isPassed ? CircleCheck : Circle;

  return (
    <Link
      className={styles.exam}
      to={generatePath(SitePath.Exam, { examId: exam.id })}
    >
      <span>{TOPIC_EXAM}</span>{' '}
      <span className={hiddenStyles.visuallyHidden}>{topicTitle}</span>{' '}
      <span className={`${styles.state} ${exam.isPassed ? styles.passed : ''}`}>
        <Icon aria-hidden="true" />
        {exam.isPassed ? PASSED : NOT_PASSED}
      </span>
    </Link>
  );
}
