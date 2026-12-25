import { Plus } from 'lucide-react';
import Button from 'common/components/Button';
import RelationshipRow from 'modules/exercise/components/RelationshipRow';
import { CONTROL_KEY } from 'modules/exercise/keys';
import { RELATIONSHIPS } from 'modules/exercise/locales';
import getControlId from 'modules/exercise/utils/getControlId';
import { ADD_RELATIONSHIP } from './locales';
import styles from './styles.module.css';
import type { RelationshipListProps } from './types';

export default function RelationshipList({
  id,
  relationships,
  given,
  tableNames,
  canAddParts,
  onChange,
}: RelationshipListProps) {
  const handleAddClick = () => onChange({ type: 'addRelationship' });

  if (!canAddParts && relationships.length === 0) {
    return null;
  }

  return (
    <div className={styles.list}>
      <h3>{RELATIONSHIPS}</h3>
      <ul className={styles.rows}>
        {relationships.map((relationship, index) => (
          <RelationshipRow
            key={CONTROL_KEY.relationship(index)}
            id={id}
            index={index}
            relationship={relationship}
            given={given[index]}
            tableNames={tableNames}
            isRemovable={canAddParts && index >= given.length}
            onChange={onChange}
          />
        ))}
      </ul>
      {canAddParts && (
        <Button
          id={getControlId({ id, control: CONTROL_KEY.addRelationship })}
          className={styles.add}
          variant="soft"
          onClick={handleAddClick}
        >
          <Plus size={20} aria-hidden="true" />
          {ADD_RELATIONSHIP}
        </Button>
      )}
    </div>
  );
}
