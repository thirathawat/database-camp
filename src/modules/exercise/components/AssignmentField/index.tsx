import { CONTROL_KEY } from 'modules/exercise/keys';
import getControlId from 'modules/exercise/utils/getControlId';
import toTextOptions from 'modules/exercise/utils/toTextOptions';
import AssignmentRow from './components/AssignmentRow';
import type { ItemValue } from './components/AssignmentRow/types';
import styles from './styles.module.css';
import type { AssignmentFieldProps } from './types';

/** A list beside each item, for matching and grouping. */
export default function AssignmentField({
  id,
  items,
  options,
  values,
  onValuesChange,
}: AssignmentFieldProps) {
  const choices = toTextOptions(options);
  const handleValueChange = ({ index, value }: ItemValue) =>
    onValuesChange(values.with(index, value));

  return (
    <ul className={styles.items}>
      {items.map((item, index) => (
        <AssignmentRow
          key={item}
          id={getControlId({ id, control: CONTROL_KEY.item(index) })}
          index={index}
          item={item}
          value={values[index] ?? ''}
          options={choices}
          onValueChange={handleValueChange}
        />
      ))}
    </ul>
  );
}
