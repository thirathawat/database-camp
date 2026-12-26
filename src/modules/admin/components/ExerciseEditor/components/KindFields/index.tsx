import CompletionFields from 'modules/admin/components/ExerciseEditor/components/CompletionFields';
import DependenciesFields from 'modules/admin/components/ExerciseEditor/components/DependenciesFields';
import DiagramFields from 'modules/admin/components/ExerciseEditor/components/DiagramFields';
import GroupingFields from 'modules/admin/components/ExerciseEditor/components/GroupingFields';
import MatchingFields from 'modules/admin/components/ExerciseEditor/components/MatchingFields';
import MultipleChoiceFields from 'modules/admin/components/ExerciseEditor/components/MultipleChoiceFields';
import PeerReviewFields from 'modules/admin/components/ExerciseEditor/components/PeerReviewFields';
import { ExerciseKind } from 'modules/api/constants';
import type { KindFieldsProps } from './types';

/** The fields that fit the kind of an exercise. */
export default function KindFields({
  value,
  earlierActivities = [],
  ...props
}: KindFieldsProps) {
  switch (value.kind) {
    case ExerciseKind.MultipleChoice:
      return <MultipleChoiceFields value={value} {...props} />;
    case ExerciseKind.Matching:
      return <MatchingFields value={value} {...props} />;
    case ExerciseKind.Completion:
      return <CompletionFields value={value} {...props} />;
    case ExerciseKind.Grouping:
      return <GroupingFields value={value} {...props} />;
    case ExerciseKind.FunctionalDependencies:
      return <DependenciesFields value={value} {...props} />;
    case ExerciseKind.Diagram:
      return <DiagramFields value={value} {...props} />;
    case ExerciseKind.PeerReview:
      return (
        <PeerReviewFields
          value={value}
          earlierActivities={earlierActivities}
          {...props}
        />
      );
  }
}
