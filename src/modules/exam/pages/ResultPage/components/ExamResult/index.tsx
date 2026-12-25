import BadgeMedal from 'common/components/BadgeMedal';
import Panel from 'common/components/Panel';
import ResultPanel from 'common/components/ResultPanel';
import { ResultKind } from 'common/components/ResultPanel/constants';
import { NOT_PASSED, PASSED } from 'modules/course/locales';
import { score } from 'modules/exam/locales';
import ResultActions from 'modules/exam/pages/ResultPage/components/ResultActions';
import WrongQuestions from 'modules/exam/pages/ResultPage/components/WrongQuestions';
import type { ResultProps } from 'modules/exam/pages/ResultPage/types';
import * as locales from './locales';
import styles from './styles.module.css';

export default function ExamResult({ attempt }: ResultProps) {
  const { title, isPassed, badgeName } = attempt;

  return (
    <>
      <Panel className={styles.verdict}>
        <p className={styles.exam}>{title}</p>
        <h1>{isPassed ? PASSED : NOT_PASSED}</h1>
        <ResultPanel kind={isPassed ? ResultKind.Right : ResultKind.Wrong}>
          {isPassed ? score(attempt) : `${score(attempt)} ${locales.PASSING}`}
        </ResultPanel>
        {isPassed && badgeName && (
          <p className={styles.badge}>
            <BadgeMedal />
            {locales.badge(badgeName)}
          </p>
        )}
        <ResultActions attempt={attempt} />
      </Panel>
      <WrongQuestions attempt={attempt} />
    </>
  );
}
