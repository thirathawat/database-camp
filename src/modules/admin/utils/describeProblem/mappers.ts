import { UnsendableCode } from 'modules/admin/constants';
import * as adminLocales from 'modules/admin/locales';
import type { PartProblem } from 'modules/admin/types';
import { ContentProblemCode } from 'modules/api/constants';
import * as locales from './locales';

/** Names one part of a list, given its number. */
export const PLACE_MAPPER: Partial<Record<string, (number: number) => string>> =
  {
    activities: adminLocales.activityAt,
    hints: adminLocales.hintAt,
    options: adminLocales.optionAt,
    pairs: adminLocales.pairAt,
    blanks: adminLocales.blankAt,
    groups: adminLocales.groupAt,
    items: adminLocales.itemAt,
    decoys: adminLocales.decoyAt,
  };

/**
 * What to do about a problem, by the path within the document or within one of
 * its activities, without the places in lists.
 */
export const MESSAGE_MAPPER: Partial<
  Record<string, Partial<Record<PartProblem['code'], string>>>
> = {
  title: { [ContentProblemCode.Missing]: locales.TITLE_MISSING },
  text: { [ContentProblemCode.Missing]: locales.LESSON_TEXT_MISSING },
  topicId: {
    [ContentProblemCode.Missing]: adminLocales.CHOOSE_TOPIC,
    [ContentProblemCode.Unknown]: locales.TOPIC_UNKNOWN,
  },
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
};

/** What to do about a problem that is the same for every text. */
export const TEXT_MESSAGE_MAPPER: Partial<Record<PartProblem['code'], string>> =
  {
    [ContentProblemCode.Missing]: locales.TEXT_MISSING,
    [ContentProblemCode.Repeated]: locales.TEXT_REPEATED,
    [ContentProblemCode.Padded]: locales.TEXT_PADDED,
  };
