import type { CourseTopic } from 'modules/api/types';

export interface TopicExamLinkProps {
  exam: NonNullable<CourseTopic['exam']>;
  topicTitle: string;
}
