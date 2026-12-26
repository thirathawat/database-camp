import type { TopicField } from 'modules/admin/types';

/** What to tell the admin about each field that cannot be sent. */
export type TopicMistakes = Partial<Record<TopicField, string>>;
