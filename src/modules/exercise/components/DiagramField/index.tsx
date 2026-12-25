import { Plus } from 'lucide-react';
import Button from 'common/components/Button';
import DiagramPicture from 'modules/exercise/components/DiagramPicture';
import RelationshipList from 'modules/exercise/components/RelationshipList';
import TableCard from 'modules/exercise/components/TableCard';
import useFocusAfterRender from 'modules/exercise/hooks/useFocusAfterRender';
import { CONTROL_KEY } from 'modules/exercise/keys';
import changeDiagram from 'modules/exercise/utils/changeDiagram';
import type { DiagramChange } from 'modules/exercise/utils/changeDiagram/types';
import getControlId from 'modules/exercise/utils/getControlId';
import getDiagramFocus from 'modules/exercise/utils/getDiagramFocus';
import getNameChoices from 'modules/exercise/utils/getNameChoices';
import { ADD_TABLE } from './locales';
import styles from './styles.module.css';
import type { DiagramFieldProps } from './types';

export default function DiagramField({
  id,
  exercise,
  answer,
  onAnswerChange,
}: DiagramFieldProps) {
  const { diagram } = answer;
  const focusAfterRender = useFocusAfterRender();
  const { start, showsGaps } = exercise;
  const names = diagram.tables.map((table) => table.name).filter(Boolean);
  const options = getNameChoices(exercise);

  const handleChange = (change: DiagramChange) => {
    const controls = getDiagramFocus({ diagram, change });
    focusAfterRender(controls.map((control) => getControlId({ id, control })));
    onAnswerChange({
      ...answer,
      diagram: changeDiagram({ diagram, change }),
    });
  };
  const handleAddClick = () => handleChange({ type: 'addTable' });

  return (
    <div className={styles.diagram}>
      <div className={styles.tables}>
        {diagram.tables.map((table, index) => (
          <TableCard
            key={CONTROL_KEY.table(index)}
            id={id}
            index={index}
            table={table}
            given={start.tables[index]}
            options={options}
            canAddParts={!showsGaps}
            onChange={handleChange}
          />
        ))}
      </div>
      {!showsGaps && (
        <Button
          id={getControlId({ id, control: CONTROL_KEY.addTable })}
          className={styles.add}
          variant="soft"
          onClick={handleAddClick}
        >
          <Plus size={20} aria-hidden="true" />
          {ADD_TABLE}
        </Button>
      )}
      <RelationshipList
        id={id}
        relationships={diagram.relationships}
        given={start.relationships}
        tableNames={[...new Set(names)]}
        canAddParts={!showsGaps}
        onChange={handleChange}
      />
      <DiagramPicture diagram={diagram} />
    </div>
  );
}
