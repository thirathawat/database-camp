import { generatePath, Link } from 'react-router';
import { NOT_PASSED, PASSED } from 'modules/course/locales';
import { score } from 'modules/exam/locales';
import { SitePath } from 'modules/root/paths';
import { DATE_FORMAT } from './constants';
import styles from './styles.module.css';
import type { AttemptItemProps } from './types';

export default function AttemptItem({ attempt }: AttemptItemProps) {
  const { id, title, submittedAt, isPassed } = attempt;

  return (
    <li>
      <Link
        className={styles.attempt}
        to={generatePath(SitePath.Result, { attemptId: id })}
      >
        <span className={styles.title}>{title}</span>
        <span>{DATE_FORMAT.format(new Date(submittedAt))}</span>
        <span>{score(attempt)}</span>
        {isPassed !== undefined && (
          <span>{isPassed ? PASSED : NOT_PASSED}</span>
        )}
      </Link>
    </li>
  );
}
