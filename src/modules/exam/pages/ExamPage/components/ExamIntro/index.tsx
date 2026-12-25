import Button from 'common/components/Button';
import Markdown from 'common/components/Markdown';
import Panel from 'common/components/Panel';
import { ExamKind } from 'modules/api/constants';
import * as locales from './locales';
import styles from './styles.module.css';
import type { ExamIntroProps } from './types';

export default function ExamIntro({ exam, onStart }: ExamIntroProps) {
  const isPlacement = exam.kind === ExamKind.Placement;

  return (
    <Panel className={styles.intro}>
      <Markdown>{exam.instruction}</Markdown>
      <ul className={styles.facts}>
        <li>{locales.questionCount(exam.questions.length)}</li>
        <li>{isPlacement ? locales.PLACEMENT_PURPOSE : locales.PASSING}</li>
        {isPlacement && <li>{locales.PLACEMENT_ONCE}</li>}
        {exam.badgeName && <li>{locales.badge(exam.badgeName)}</li>}
      </ul>
      <Button className={styles.start} variant="nextStep" onClick={onStart}>
        {locales.START}
      </Button>
    </Panel>
  );
}
