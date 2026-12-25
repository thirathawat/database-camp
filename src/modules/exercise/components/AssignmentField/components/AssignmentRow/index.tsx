import TextSelect from 'modules/exercise/components/TextSelect';
import styles from './styles.module.css';
import type { AssignmentRowProps } from './types';

export default function AssignmentRow({
  id,
  index,
  item,
  value,
  options,
  onValueChange,
}: AssignmentRowProps) {
  const nameId = `${id}-name`;
  const handleValueChange = (chosen: string) =>
    onValueChange({ index, value: chosen });

  return (
    <li className={styles.item}>
      <span className={styles.name} id={nameId}>
        {item}
      </span>
      <TextSelect
        id={id}
        className={styles.list}
        aria-labelledby={nameId}
        value={value}
        options={options}
        onValueChange={handleValueChange}
      />
    </li>
  );
}
