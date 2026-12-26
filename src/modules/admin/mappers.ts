import * as locales from 'modules/admin/locales';
import { ContentCollection, RefusalCode } from 'modules/api/constants';
import type { Problem } from 'modules/api/types';

/** What one document of a collection is called. */
export const DOCUMENT_NAME_MAPPER: Record<ContentCollection, string> = {
  [ContentCollection.Topics]: locales.TOPIC,
  [ContentCollection.Lessons]: locales.LESSON,
};

/** Refusals of any change; the others say `REFUSED`. */
export const REFUSAL_MESSAGE_MAPPER: Partial<Record<Problem['code'], string>> =
  {
    [RefusalCode.AdminOnly]: locales.NOT_ADMIN,
    [RefusalCode.TooLarge]: locales.TOO_LARGE,
    [RefusalCode.NotFound]: locales.GONE,
    [RefusalCode.TopicInUse]: locales.TOPIC_IN_USE,
  };
