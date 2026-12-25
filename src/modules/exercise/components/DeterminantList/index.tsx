import { Plus } from 'lucide-react';
import Button from 'common/components/Button';
import { CONTROL_KEY } from 'modules/exercise/keys';
import { DEPENDENCY_LABEL } from 'modules/exercise/locales';
import getControlId from 'modules/exercise/utils/getControlId';
import Determinant from './components/Determinant';
import { ADD_DETERMINANT, ADD_DETERMINANT_TO } from './locales';
import styles from './styles.module.css';
import type { DeterminantListProps } from './types';

export default function DeterminantList({
  id,
  index,
  dependency: { determinants },
  given,
  options,
  canAddParts,
  onChange,
}: DeterminantListProps) {
  const addId = getControlId({
    id,
    control: CONTROL_KEY.addDeterminant(index),
  });
  const handleAddClick = () =>
    onChange({ type: 'addDeterminant', dependency: index });

  return (
    <div className={styles.determinants}>
      {determinants.map((text, determinant) => {
        const control = CONTROL_KEY.determinant({
          dependency: index,
          determinant,
        });
        return (
          <Determinant
            key={control}
            id={getControlId({ id, control })}
            dependency={index}
            determinant={determinant}
            text={text}
            isGiven={Boolean(given?.determinants[determinant])}
            isRemovable={
              canAddParts && determinant >= (given?.determinants.length ?? 0)
            }
            options={options}
            onChange={onChange}
          />
        );
      })}
      {canAddParts && (
        <Button
          id={addId}
          className={styles.add}
          variant="soft"
          aria-label={ADD_DETERMINANT_TO(DEPENDENCY_LABEL(index + 1))}
          onClick={handleAddClick}
        >
          <Plus size={20} aria-hidden="true" />
          {ADD_DETERMINANT}
        </Button>
      )}
    </div>
  );
}
