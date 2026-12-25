import type { ChangeEvent } from 'react';
import CheckboxButton from 'common/components/CheckboxButton';
import type { Column } from 'modules/api/types';
import RemoveButton from 'modules/exercise/components/RemoveButton';
import TextSelect from 'modules/exercise/components/TextSelect';
import { KEYS } from 'modules/exercise/constants';
import { COLUMN_LABEL } from 'modules/exercise/locales';
import toTextOptions from 'modules/exercise/utils/toTextOptions';
import givenStyles from 'modules/exercise/styles/given.module.css';
import { COLUMN_NAME_LABEL, KEY_LABEL, REMOVE_COLUMN } from './locales';
import styles from './styles.module.css';
import type { ColumnRowProps } from './types';

export default function ColumnRow({
  id,
  tableLabel: table,
  place,
  column,
  given,
  options,
  isRemovable,
  onChange,
}: ColumnRowProps) {
  const position = place.column + 1;
  const label = COLUMN_LABEL({ name: column.name, position });
  const changeColumn = (value: Column) =>
    onChange({ type: 'changeColumn', ...place, value });
  const handleNameChange = (name: string) => changeColumn({ ...column, name });
  const handleMarkChange = ({ target }: ChangeEvent<HTMLInputElement>) =>
    changeColumn({ ...column, [target.name]: target.checked });
  const handleRemoveClick = () => onChange({ type: 'removeColumn', ...place });

  return (
    <li className={styles.row} id={id}>
      {given?.name ? (
        <span className={`${givenStyles.given} ${styles.given}`}>
          {column.name}
        </span>
      ) : (
        <TextSelect
          className={styles.name}
          aria-label={COLUMN_NAME_LABEL({ table, position })}
          value={column.name}
          options={toTextOptions(options)}
          onValueChange={handleNameChange}
        />
      )}
      <span className={styles.keys}>
        {KEYS.map(({ mark, short, long }) => (
          <CheckboxButton
            key={mark}
            name={mark}
            aria-label={KEY_LABEL({ table, column: label, key: long })}
            checked={column[mark]}
            disabled={given?.[mark]}
            onChange={handleMarkChange}
          >
            {short}
          </CheckboxButton>
        ))}
        {isRemovable && (
          <RemoveButton
            aria-label={REMOVE_COLUMN({ table, column: label })}
            onClick={handleRemoveClick}
          />
        )}
      </span>
    </li>
  );
}
