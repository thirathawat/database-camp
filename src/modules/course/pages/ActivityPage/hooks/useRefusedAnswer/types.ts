export interface UseRefusedAnswerReturn {
  /** Whether the form that said an answer was refused has been replaced. */
  isRefusedFormGone: boolean;
  /** An answer to this exercise was refused, and the lesson loads again. */
  rememberRefusal: () => void;
  /** An answer was right, so nothing is left to tell. */
  forgetRefusal: () => void;
  /** The learner changed or sent an answer. */
  handleNewAnswer: () => void;
}
