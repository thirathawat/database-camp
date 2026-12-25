import type { ExerciseKind } from 'modules/api/constants';
import type { ExerciseOf } from 'modules/api/types';
import type { TextOption } from 'modules/exercise/components/TextSelect/types';

export interface BlankText {
  blankId: string;
  text: string;
}

export interface CompletionSentenceProps {
  /** Of the list. */
  id: string;
  /** Counted from 0. */
  index: number;
  blank: ExerciseOf<ExerciseKind.Completion>['blanks'][number];
  text: string;
  options: TextOption[];
  onTextChange: (chosen: BlankText) => void;
}
