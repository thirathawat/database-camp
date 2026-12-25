export interface UseSubmitGuardParams {
  /** Of the first question whose answer the server would refuse. */
  refusedNumber?: number;
  /** The learner is asked once more before the exam is sent. */
  needsConfirmation: boolean;
  onSubmit: () => void;
}

export interface UseSubmitGuardReturn {
  /** Sending was stopped at an answer that the server would refuse. */
  isBlocked: boolean;
  /** The learner is being asked once more. */
  isConfirming: boolean;
  /** For the button that sends. */
  submit: () => void;
  /** Tries again after a sending that failed, without asking again. */
  sendAgain: () => void;
  /** The learner said yes. */
  confirm: () => void;
  /** The learner said no. */
  cancel: () => void;
}
