import { RequestKind } from 'modules/course/constants';
import * as locales from 'modules/course/pages/ActivityPage/locales';

/** What the button says while something is under way. */
export const WORKING_LABEL_MAPPER: Record<RequestKind, string> = {
  [RequestKind.Answer]: locales.WAITING_FOR_ANSWER,
  [RequestKind.Hint]: locales.OPENING,
};
