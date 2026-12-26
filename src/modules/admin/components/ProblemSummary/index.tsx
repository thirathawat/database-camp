import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import focusInView from 'common/utils/focusInView';
import { EditorAction } from 'modules/admin/constants';
import describeProblem from 'modules/admin/utils/describeProblem';
import * as locales from './locales';
import styles from './styles.module.css';
import type { ProblemSummaryProps } from './types';

/** Leads to every part of a document that has to change. */
export default function ProblemSummary({
  editor,
  toPage,
}: ProblemSummaryProps) {
  const { problems, refusalCount, refusedAction } = editor;
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => focusInView(titleRef.current), [refusalCount]);

  if (problems.length === 0) {
    return null;
  }
  return (
    <section className={styles.summary}>
      <h2 ref={titleRef} tabIndex={-1}>
        {refusedAction === EditorAction.Publish
          ? locales.publishTitle(problems.length)
          : locales.saveTitle(problems.length)}
      </h2>
      <ul>
        {problems.map((problem) => {
          const { place, message } = describeProblem(problem);
          return (
            <li key={`${problem.path} ${problem.code}`}>
              <Link
                to={{
                  pathname: toPage?.(problem.path),
                  hash: encodeURIComponent(problem.path),
                }}
              >
                {place ? `${place}: ${message}` : message}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
