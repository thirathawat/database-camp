/** Names the elements of an exam that are moved to, each by its question. */
export const ELEMENT_ID = {
  question: (number: number) => `question-${number}`,
  reviewItem: (number: number) => `review-question-${number}`,
};
