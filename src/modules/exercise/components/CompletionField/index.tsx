import { CONTROL_KEY } from 'modules/exercise/keys';
import getControlId from 'modules/exercise/utils/getControlId';
import toTextOptions from 'modules/exercise/utils/toTextOptions';
import CompletionSentence from './components/CompletionSentence';
import type { BlankText } from './components/CompletionSentence/types';
import styles from './styles.module.css';
import type { CompletionFieldProps } from './types';

export default function CompletionField({
  id,
  exercise,
  answer,
  onAnswerChange,
}: CompletionFieldProps) {
  const choices = toTextOptions(exercise.wordBank);
  const textOf = (blankId: string) =>
    answer.blanks.find((blank) => blank.id === blankId)?.text ?? '';
  const handleTextChange = ({ blankId, text }: BlankText) =>
    onAnswerChange({
      ...answer,
      blanks: exercise.blanks.map((blank) => ({
        id: blank.id,
        text: blank.id === blankId ? text : textOf(blank.id),
      })),
    });

  return (
    <ol className={styles.sentences}>
      {exercise.blanks.map((blank, index) => (
        <CompletionSentence
          key={blank.id}
          id={getControlId({ id, control: CONTROL_KEY.blank(index) })}
          index={index}
          blank={blank}
          text={textOf(blank.id)}
          options={choices}
          onTextChange={handleTextChange}
        />
      ))}
    </ol>
  );
}
