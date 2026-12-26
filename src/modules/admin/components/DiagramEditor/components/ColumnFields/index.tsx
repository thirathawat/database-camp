import type { ChangeEvent } from 'react';
import CheckboxButton from 'common/components/CheckboxButton';
import TextField from 'common/components/TextField';
import CheckboxField from 'modules/admin/components/CheckboxField';
import { KEYS } from 'modules/exercise/constants';
import * as locales from './locales';
import styles from './styles.module.css';
import type { ColumnFieldsProps } from './types';

/** A column, the keys it is part of and whether learners see it. */
export default function ColumnFields({
  part,
  path,
  name,
  canGive,
  onChange,
  errorOf,
}: ColumnFieldsProps) {
  const handleNameChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    onChange({ ...part, name: target.value });
  };
  const handleMarkChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    const mark = { [target.value]: target.checked };
    onChange({
      ...part,
      ...mark,
      given: part.given && { ...part.given, ...mark },
    });
  };
  const handleGivenChange = (isGiven: boolean) => {
    const { isPrimaryKey, isForeignKey } = part;
    onChange({
      ...part,
      given: isGiven
        ? { name: part.name, isPrimaryKey, isForeignKey }
        : undefined,
    });
  };

  return (
    <div className={styles.column}>
      <TextField
        label={name}
        name={`${path}.name`}
        errorMessage={errorOf(`${path}.name`)}
        value={part.name}
        onChange={handleNameChange}
      />
      <div className={styles.settings}>
        {KEYS.map(({ mark, short }) => (
          <CheckboxButton
            key={mark}
            value={mark}
            aria-label={locales.keyOf(short, name)}
            checked={part[mark]}
            onChange={handleMarkChange}
          >
            {short}
          </CheckboxButton>
        ))}
        {canGive && (
          <CheckboxField
            checked={part.given !== undefined}
            onChange={handleGivenChange}
          >
            {locales.GIVEN}
          </CheckboxField>
        )}
      </div>
    </div>
  );
}
