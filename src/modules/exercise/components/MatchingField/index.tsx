import AssignmentField from 'modules/exercise/components/AssignmentField';
import type { MatchingFieldProps } from './types';

export default function MatchingField({
  id,
  exercise,
  answer,
  onAnswerChange,
}: MatchingFieldProps) {
  const rights = new Map(answer.pairs.map((pair) => [pair.left, pair.right]));
  const handleValuesChange = (values: string[]) =>
    onAnswerChange({
      ...answer,
      pairs: exercise.lefts.map((left, index) => ({
        left,
        right: values[index] ?? '',
      })),
    });

  return (
    <AssignmentField
      id={id}
      items={exercise.lefts}
      options={exercise.rights}
      values={exercise.lefts.map((left) => rights.get(left) ?? '')}
      onValuesChange={handleValuesChange}
    />
  );
}
