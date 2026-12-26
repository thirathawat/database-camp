import { ExerciseKind } from 'modules/api/constants';

/** What an admin asked for with a whole document; the first is told first. */
export enum EditorAction {
  Save = 'save',
  Publish = 'publish',
}

/** What the last action on a document did. */
export enum EditorNotice {
  Saved = 'saved',
  /** The latest version took the place of what was entered. */
  LatestOpened = 'latestOpened',
}

/** Why content cannot be sent at all. */
export enum UnsendableCode {
  NotWholeNumber = 'NOT_WHOLE_NUMBER',
}

/** The kinds of exercises that can be chosen, in the order of the list. */
export const EDITABLE_KINDS = [
  ExerciseKind.MultipleChoice,
  ExerciseKind.Matching,
  ExerciseKind.Completion,
  ExerciseKind.Grouping,
] as const;
