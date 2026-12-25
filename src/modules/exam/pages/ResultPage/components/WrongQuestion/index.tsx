import Markdown from 'common/components/Markdown';
import Panel from 'common/components/Panel';
import { questionLabel } from 'modules/exam/locales';
import styles from './styles.module.css';
import type { WrongQuestionProps } from './types';

export default function WrongQuestion({
  question,
  number,
}: WrongQuestionProps) {
  return (
    <li className={styles.question}>
      <h3>{questionLabel(number)}</h3>
      {question.story && (
        <Panel variant="story">
          <Markdown>{question.story}</Markdown>
        </Panel>
      )}
      <Markdown>{question.prompt}</Markdown>
    </li>
  );
}
