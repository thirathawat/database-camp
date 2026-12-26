import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import focusInView from 'common/utils/focusInView';
import describeProblem from 'modules/admin/utils/describeProblem';
import * as locales from './locales';
import styles from './styles.module.css';
import type { ProblemSummaryProps } from './types';

/** Leads to every part of a document that has to change. */
export default function ProblemSummary({
  problems,
  refusalCount,
}: ProblemSummaryProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => focusInView(titleRef.current), [refusalCount]);

  if (problems.length === 0) {
    return null;
  }
  return (
    <section className={styles.summary}>
      <h2 ref={titleRef} tabIndex={-1}>
        {locales.title(problems.length)}
      </h2>
      <ul>
        {problems.map((problem) => {
          const { place, message } = describeProblem(problem);
          return (
            <li key={`${problem.path} ${problem.code}`}>
              <Link to={{ hash: encodeURIComponent(problem.path) }}>
                {place ? `${place}: ${message}` : message}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
