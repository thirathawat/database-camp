export interface QuestionNavigationProps {
  /** Absent on the first question. */
  previousId?: string;
  /** Absent on the last question. */
  nextId?: string;
  onOpenQuestion: (questionId: string) => void;
  onReview: () => void;
}
