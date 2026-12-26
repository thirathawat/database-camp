import type { ChangeEvent } from 'react';
import SelectField from 'common/components/SelectField';
import CheckboxField from 'modules/admin/components/CheckboxField';
import * as adminLocales from 'modules/admin/locales';
import { Cardinality } from 'modules/api/constants';
import * as exerciseLocales from 'modules/exercise/locales';
import { CARDINALITY_LABEL_MAPPER } from 'modules/exercise/mappers';
import * as locales from './locales';
import styles from './styles.module.css';
import type { RelationshipFieldsProps } from './types';

/** Two tables and how many rows of one belong to a row of the other. */
export default function RelationshipFields({
  part,
  path,
  name,
  tables,
  onChange,
  errorOf,
}: RelationshipFieldsProps) {
  const from = tables.find(({ id }) => id === part.from);
  const to = tables.find(({ id }) => id === part.to);
  const cardinality = Object.values(Cardinality).find(
    (known) => known === part.cardinality,
  );
  const tableOptions = tables.map((table, index) => (
    <option key={table.id} value={table.id}>
      {table.name.trim() || adminLocales.tableAt(index + 1)}
    </option>
  ));

  const handleFromChange = ({ target }: ChangeEvent<HTMLSelectElement>) => {
    onChange({ ...part, from: target.value });
  };
  const handleCardinalityChange = ({
    target,
  }: ChangeEvent<HTMLSelectElement>) => {
    onChange({ ...part, cardinality: target.value });
  };
  const handleToChange = ({ target }: ChangeEvent<HTMLSelectElement>) => {
    onChange({ ...part, to: target.value });
  };
  const handleGivenChange = (isGiven: boolean) => {
    onChange({
      ...part,
      given: isGiven
        ? { from: part.from, to: part.to, cardinality: part.cardinality }
        : undefined,
    });
  };

  return (
    <>
      <h3>{name}</h3>
      <div className={styles.parts}>
        <SelectField
          label={exerciseLocales.FIRST_TABLE}
          name={`${path}.from`}
          errorMessage={errorOf(`${path}.from`)}
          value={from?.id ?? ''}
          onChange={handleFromChange}
        >
          {!from && <option value="">{locales.CHOOSE_TABLE}</option>}
          {tableOptions}
        </SelectField>
        <SelectField
          label={exerciseLocales.CARDINALITY}
          name={`${path}.cardinality`}
          errorMessage={errorOf(`${path}.cardinality`)}
          value={cardinality ?? ''}
          onChange={handleCardinalityChange}
        >
          {!cardinality && (
            <option value="">{locales.CHOOSE_CARDINALITY}</option>
          )}
          {Object.values(Cardinality).map((known) => (
            <option key={known} value={known}>
              {CARDINALITY_LABEL_MAPPER[known]}
            </option>
          ))}
        </SelectField>
        <SelectField
          label={exerciseLocales.SECOND_TABLE}
          name={`${path}.to`}
          errorMessage={errorOf(`${path}.to`)}
          value={to?.id ?? ''}
          onChange={handleToChange}
        >
          {!to && <option value="">{locales.CHOOSE_TABLE}</option>}
          {tableOptions}
        </SelectField>
      </div>
      {from?.given && to?.given && (
        <CheckboxField
          checked={part.given !== undefined}
          onChange={handleGivenChange}
        >
          {locales.GIVEN}
        </CheckboxField>
      )}
    </>
  );
}
