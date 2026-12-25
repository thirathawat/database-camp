import AssignmentField from 'modules/exercise/components/AssignmentField';
import type { GroupingFieldProps } from './types';

export default function GroupingField({
  id,
  exercise,
  answer,
  onAnswerChange,
}: GroupingFieldProps) {
  const groups = new Map(
    answer.items.map((placed) => [placed.item, placed.group]),
  );
  const handleValuesChange = (values: string[]) =>
    onAnswerChange({
      ...answer,
      items: exercise.items.map((item, index) => ({
        item,
        group: values[index] ?? '',
      })),
    });

  return (
    <AssignmentField
      id={id}
      items={exercise.items}
      options={exercise.groups}
      values={exercise.items.map((item) => groups.get(item) ?? '')}
      onValuesChange={handleValuesChange}
    />
  );
}
