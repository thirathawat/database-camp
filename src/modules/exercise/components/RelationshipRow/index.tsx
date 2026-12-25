import type { Relationship } from 'modules/api/types';
import RemoveButton from 'modules/exercise/components/RemoveButton';
import { CONTROL_KEY } from 'modules/exercise/keys';
import * as moduleLocales from 'modules/exercise/locales';
import getControlId from 'modules/exercise/utils/getControlId';
import toTextOptions from 'modules/exercise/utils/toTextOptions';
import RelationshipPart from './components/RelationshipPart';
import type { PartValue } from './components/RelationshipPart/types';
import { CARDINALITY_OPTIONS } from './constants';
import { GONE_TABLE, REMOVE_RELATIONSHIP } from './locales';
import styles from './styles.module.css';
import type { RelationshipRowProps } from './types';

export default function RelationshipRow({
  id,
  index,
  relationship,
  given,
  tableNames,
  isRemovable,
  onChange,
}: RelationshipRowProps) {
  const label = moduleLocales.RELATIONSHIP_LABEL(index + 1);
  const tableOptions = (chosen: string) => [
    ...toTextOptions(tableNames),
    ...(chosen && !tableNames.includes(chosen)
      ? [{ value: chosen, label: GONE_TABLE(chosen) }]
      : []),
  ];
  const parts = [
    {
      field: 'from',
      name: moduleLocales.FIRST_TABLE,
      options: tableOptions(relationship.from),
    },
    {
      field: 'cardinality',
      name: moduleLocales.CARDINALITY,
      options: CARDINALITY_OPTIONS,
    },
    {
      field: 'to',
      name: moduleLocales.SECOND_TABLE,
      options: tableOptions(relationship.to),
    },
  ] as const;
  const handlePartChange = ({ field, value }: PartValue) =>
    onChange({
      type: 'changeRelationship',
      relationship: index,
      value: { ...relationship, [field]: value } as Relationship,
    });
  const handleRemoveClick = () =>
    onChange({ type: 'removeRelationship', relationship: index });

  return (
    <li
      className={styles.row}
      id={getControlId({ id, control: CONTROL_KEY.relationship(index) })}
    >
      {parts.map(({ field, name, options }) => (
        <RelationshipPart
          key={field}
          id={getControlId({
            id,
            control: CONTROL_KEY.relationshipField({
              relationship: index,
              field,
            }),
          })}
          label={`${label}, ${name}`}
          field={field}
          value={relationship[field]}
          options={options}
          isGiven={Boolean(given?.[field])}
          onPartChange={handlePartChange}
        />
      ))}
      {isRemovable && (
        <RemoveButton
          aria-label={REMOVE_RELATIONSHIP(index + 1)}
          onClick={handleRemoveClick}
        />
      )}
    </li>
  );
}
