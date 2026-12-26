import * as locales from 'modules/admin/locales';
import type { TopicContent } from 'modules/admin/types';
import type { TopicMistakes } from './types';

/**
 * Finds what the server would refuse in a topic.
 *
 * @returns Nothing for each field that can be sent
 *
 * @example
 * ```ts
 * findTopicMistakes({ title: 'Design', summary: '', position: 1 }) // {}
 * ```
 */
export default function findTopicMistakes({
  title,
  position,
}: TopicContent): TopicMistakes {
  return {
    ...(!title.trim() && { title: locales.TOPIC_TITLE_MISSING }),
    ...(Number.isNaN(position) && { position: locales.POSITION_MISTAKEN }),
  };
}
