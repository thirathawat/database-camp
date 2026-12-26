interface OfTopic {
  topicId: string;
}

export interface FindTopicUseParams {
  topicId: string;
  lessons: { content: OfTopic }[];
  exams: {
    isPublished: boolean;
    content: OfTopic & { kind: string; questions: OfTopic[] };
  }[];
}
