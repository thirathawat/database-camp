import { Plus } from 'lucide-react';
import Button from 'common/components/Button';
import ColumnRow from 'modules/exercise/components/ColumnRow';
import TextSelect from 'modules/exercise/components/TextSelect';
import { CONTROL_KEY } from 'modules/exercise/keys';
import { TABLE_LABEL } from 'modules/exercise/locales';
import getControlId from 'modules/exercise/utils/getControlId';
import toTextOptions from 'modules/exercise/utils/toTextOptions';
import * as locales from './locales';
import styles from './styles.module.css';
import type { TableCardProps } from './types';

export default function TableCard({
  id,
  index,
  table,
  given,
  options,
  canAddParts,
  onChange,
}: TableCardProps) {
  const named = { name: table.name, position: index + 1 };
  const label = TABLE_LABEL(named);
  const idOf = (control: string) => getControlId({ id, control });
  const handleNameChange = (name: string) =>
    onChange({ type: 'renameTable', table: index, name });
  const handleAddColumnClick = () =>
    onChange({ type: 'addColumn', table: index });
  const handleRemoveClick = () =>
    onChange({ type: 'removeTable', table: index });

  return (
    <div
      className={styles.card}
      id={idOf(CONTROL_KEY.table(index))}
      role="group"
      aria-label={label}
    >
      {given?.name ? (
        <h3 className={styles.name}>{table.name}</h3>
      ) : (
        <TextSelect
          id={idOf(CONTROL_KEY.tableName(index))}
          aria-label={locales.TABLE_NAME_LABEL(index + 1)}
          value={table.name}
          options={toTextOptions(options.tables)}
          onValueChange={handleNameChange}
        />
      )}
      <ul className={styles.columns}>
        {table.columns.map((column, at) => {
          const place = { table: index, column: at };
          return (
            <ColumnRow
              key={CONTROL_KEY.column(place)}
              id={idOf(CONTROL_KEY.column(place))}
              tableLabel={label}
              place={place}
              column={column}
              given={given?.columns[at]}
              options={options.columns}
              isRemovable={canAddParts && at >= (given?.columns.length ?? 0)}
              onChange={onChange}
            />
          );
        })}
      </ul>
      {canAddParts && (
        <div className={styles.actions}>
          <Button
            id={idOf(CONTROL_KEY.addColumn(index))}
            className={styles.action}
            variant="soft"
            aria-label={locales.ADD_COLUMN_TO(label)}
            onClick={handleAddColumnClick}
          >
            <Plus size={20} aria-hidden="true" />
            {locales.ADD_COLUMN}
          </Button>
          {!given && (
            <Button
              className={styles.action}
              variant="soft"
              aria-label={locales.REMOVE_TABLE_NAMED(named)}
              onClick={handleRemoveClick}
            >
              {locales.REMOVE_TABLE}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
