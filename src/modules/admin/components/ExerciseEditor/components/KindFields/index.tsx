import CompletionFields from 'modules/admin/components/ExerciseEditor/components/CompletionFields';
import GroupingFields from 'modules/admin/components/ExerciseEditor/components/GroupingFields';
import MatchingFields from 'modules/admin/components/ExerciseEditor/components/MatchingFields';
import MultipleChoiceFields from 'modules/admin/components/ExerciseEditor/components/MultipleChoiceFields';
import * as locales from 'modules/admin/components/ExerciseEditor/locales';
import { ExerciseKind } from 'modules/api/constants';
import type { KindFieldsProps } from './types';

/** The fields that fit the kind of an exercise. */
export default function KindFields({ value, ...props }: KindFieldsProps) {
  switch (value.kind) {
    case ExerciseKind.MultipleChoice:
      return <MultipleChoiceFields value={value} {...props} />;
    case ExerciseKind.Matching:
      return <MatchingFields value={value} {...props} />;
    case ExerciseKind.Completion:
      return <CompletionFields value={value} {...props} />;
    case ExerciseKind.Grouping:
      return <GroupingFields value={value} {...props} />;
    default:
      return <p>{locales.NOT_EDITABLE}</p>;
  }
}
