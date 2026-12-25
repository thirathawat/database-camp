import RemoveButton from 'modules/exercise/components/RemoveButton';
import TextSelect from 'modules/exercise/components/TextSelect';
import { DEPENDENCY_LABEL, DETERMINANT_LABEL } from 'modules/exercise/locales';
import toTextOptions from 'modules/exercise/utils/toTextOptions';
import givenStyles from 'modules/exercise/styles/given.module.css';
import { REMOVE_DETERMINANT } from './locales';
import styles from './styles.module.css';
import type { DeterminantProps } from './types';

export default function Determinant({
  id,
  dependency,
  determinant,
  text,
  isGiven,
  isRemovable,
  options,
  onChange,
}: DeterminantProps) {
  const label = DEPENDENCY_LABEL(dependency + 1);
  const name = DETERMINANT_LABEL(determinant + 1);
  const place = { dependency, determinant };
  const handleValueChange = (value: string) =>
    onChange({ type: 'changeDeterminant', ...place, text: value });
  const handleRemoveClick = () =>
    onChange({ type: 'removeDeterminant', ...place });

  return (
    <span className={styles.determinant}>
      {isGiven ? (
        <span className={`${givenStyles.given} ${styles.given}`}>{text}</span>
      ) : (
        <TextSelect
          id={id}
          className={styles.list}
          aria-label={`${label}, ${name}`}
          value={text}
          options={toTextOptions(options)}
          onValueChange={handleValueChange}
        />
      )}
      {isRemovable && (
        <RemoveButton
          aria-label={REMOVE_DETERMINANT({
            determinant: name,
            dependency: label,
          })}
          onClick={handleRemoveClick}
        />
      )}
    </span>
  );
}
