import { UnsendableCode } from 'modules/admin/constants';
import * as adminLocales from 'modules/admin/locales';
import type { PartProblem } from 'modules/admin/types';
import { ContentProblemCode } from 'modules/api/constants';
import * as exerciseLocales from 'modules/exercise/locales';
import * as locales from './locales';

/** Names one part of a list, given its number. */
export const PLACE_MAPPER: Partial<Record<string, (number: number) => string>> =
  {
    activities: adminLocales.activityAt,
    questions: adminLocales.questionAt,
    hints: adminLocales.hintAt,
    options: adminLocales.optionAt,
    pairs: adminLocales.pairAt,
    blanks: adminLocales.blankAt,
    groups: adminLocales.groupAt,
    items: adminLocales.itemAt,
    decoys: adminLocales.decoyAt,
    dependencies: exerciseLocales.DEPENDENCY_LABEL,
    determinants: exerciseLocales.DETERMINANT_LABEL,
    tables: adminLocales.tableAt,
    columns: adminLocales.columnAt,
    relationships: exerciseLocales.RELATIONSHIP_LABEL,
    decoyTables: adminLocales.decoyTableAt,
    decoyColumns: adminLocales.decoyColumnAt,
    samples: adminLocales.sampleAt,
  };

type MessageMapper = Partial<
  Record<string, Partial<Record<PartProblem['code'], string>>>
>;

const toDiagramMessages = (path: string): MessageMapper => ({
  [`${path}.tables`]: {
    [ContentProblemCode.TooFew]: locales.TABLES_MISSING,
    [ContentProblemCode.NothingToDo]: locales.DIAGRAM_GIVEN,
  },
  [`${path}.tables.name`]: {
    [ContentProblemCode.Missing]: locales.TABLE_NAME_MISSING,
  },
  [`${path}.tables.columns`]: {
    [ContentProblemCode.TooFew]: locales.COLUMNS_MISSING,
  },
  [`${path}.tables.columns.name`]: {
    [ContentProblemCode.Missing]: locales.COLUMN_NAME_MISSING,
  },
  [`${path}.relationships`]: {
    [ContentProblemCode.Repeated]: locales.RELATIONSHIP_REPEATED,
  },
  [`${path}.relationships.from`]: {
    [ContentProblemCode.Missing]: locales.RELATED_TABLE_MISSING,
  },
  [`${path}.relationships.to`]: {
    [ContentProblemCode.Missing]: locales.RELATED_TABLE_MISSING,
  },
  [`${path}.relationships.cardinality`]: {
    [ContentProblemCode.Missing]: locales.CARDINALITY_MISSING,
    [ContentProblemCode.Unknown]: locales.CARDINALITY_MISSING,
  },
});

/**
 * What to do about a problem, by the path within the document or within one of
 * its activities or questions, without the places in lists.
 */
export const MESSAGE_MAPPER: MessageMapper = {
  title: { [ContentProblemCode.Missing]: locales.TITLE_MISSING },
  text: { [ContentProblemCode.Missing]: locales.LESSON_TEXT_MISSING },
  topicId: {
    [ContentProblemCode.Missing]: adminLocales.CHOOSE_TOPIC,
    [ContentProblemCode.Unknown]: locales.TOPIC_UNKNOWN,
    [ContentProblemCode.Locked]: locales.TOPIC_LOCKED,
  },
  instruction: { [ContentProblemCode.Missing]: locales.INSTRUCTION_MISSING },
  'badge.name': { [ContentProblemCode.Missing]: locales.BADGE_NAME_MISSING },
  questions: { [ContentProblemCode.TooFew]: locales.QUESTIONS_MISSING },
  videoUrl: { [ContentProblemCode.BadLink]: locales.VIDEO_LINK_BAD },
  position: { [UnsendableCode.NotWholeNumber]: adminLocales.POSITION_MISTAKEN },
  activities: { [ContentProblemCode.TooFew]: locales.ACTIVITIES_MISSING },
  prompt: { [ContentProblemCode.Missing]: locales.PROMPT_MISSING },
  points: {
    [ContentProblemCode.TooSmall]: locales.POINTS_WRONG,
    [UnsendableCode.NotWholeNumber]: locales.POINTS_WRONG,
  },
  exercise: { [ContentProblemCode.Missing]: locales.EXERCISE_MISSING },
  'hints.cost': {
    [ContentProblemCode.TooSmall]: locales.COST_WRONG,
    [UnsendableCode.NotWholeNumber]: locales.COST_WRONG,
  },
  'exercise.options': {
    [ContentProblemCode.TooFew]: locales.OPTIONS_TOO_FEW,
    [ContentProblemCode.NoSolution]: locales.CORRECT_OPTION_MISSING,
  },
  'exercise.pairs': { [ContentProblemCode.TooFew]: locales.PAIRS_MISSING },
  'exercise.pairs.right': {
    [ContentProblemCode.Missing]: locales.MATCH_MISSING,
  },
  'exercise.blanks': { [ContentProblemCode.TooFew]: locales.BLANKS_MISSING },
  'exercise.blanks.before': {
    [ContentProblemCode.Missing]: locales.SENTENCE_MISSING,
  },
  'exercise.groups': {
    [ContentProblemCode.TooFew]: locales.GROUPS_TOO_FEW,
    [ContentProblemCode.NoSolution]: locales.ITEMS_MISSING,
  },
  'exercise.decoys': { [ContentProblemCode.TooFew]: locales.DECOYS_TOO_FEW },
  'exercise.dependencies': {
    [ContentProblemCode.TooFew]: locales.DEPENDENCIES_MISSING,
    [ContentProblemCode.NothingToDo]: locales.DEPENDENCIES_GIVEN,
    [ContentProblemCode.Repeated]: locales.DEPENDENCY_REPEATED,
  },
  'exercise.dependencies.determinants': {
    [ContentProblemCode.TooFew]: locales.DETERMINANTS_MISSING,
  },
  'exercise.dependencies.dependent.text': {
    [ContentProblemCode.Missing]: locales.DEPENDENT_MISSING,
  },
  ...toDiagramMessages('exercise.solution'),
  ...toDiagramMessages('exercise.samples.diagram'),
  'exercise.diagramActivityId': {
    [ContentProblemCode.Missing]: locales.DIAGRAM_ACTIVITY_MISSING,
    [ContentProblemCode.Unknown]: locales.DIAGRAM_ACTIVITY_UNKNOWN,
  },
  'exercise.samples': { [ContentProblemCode.TooFew]: locales.SAMPLES_MISSING },
};

/** What to do about a problem that is the same for every text. */
export const TEXT_MESSAGE_MAPPER: Partial<Record<PartProblem['code'], string>> =
  {
    [ContentProblemCode.Missing]: locales.TEXT_MISSING,
    [ContentProblemCode.Repeated]: locales.TEXT_REPEATED,
    [ContentProblemCode.Padded]: locales.TEXT_PADDED,
  };
