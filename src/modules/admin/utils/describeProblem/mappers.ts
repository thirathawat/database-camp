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
  'hints.text': { [ContentProblemCode.Missing]: locales.TEXT_MISSING },
};
