import type { CourseTopic } from 'modules/api/types';

export interface TopicCardProps {
  topic: CourseTopic;
  /** The lesson that is the next step of the course, when it is one. */
  nextLessonId?: string;
}
