import TextSelect from 'modules/exercise/components/TextSelect';
import givenStyles from 'modules/exercise/styles/given.module.css';
import styles from './styles.module.css';
import type { RelationshipPartProps } from './types';

/** One table of a relationship, or how the two relate. */
export default function RelationshipPart({
  id,
  label,
  field,
  value,
  options,
  isGiven,
  onPartChange,
}: RelationshipPartProps) {
  const handleValueChange = (chosen: string) =>
    onPartChange({ field, value: chosen });

  if (isGiven) {
    const written = options.find((option) => option.value === value);
    return (
      <span className={`${givenStyles.given} ${styles.given}`}>
        {written?.label}
      </span>
    );
  }
  return (
    <TextSelect
      id={id}
      className={styles.field}
      aria-label={label}
      value={value}
      options={options}
      onValueChange={handleValueChange}
    />
  );
}
