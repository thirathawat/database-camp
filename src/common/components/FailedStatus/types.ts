/** Props of the failed state of something that was being loaded. */
export interface FailedStatusProps {
  /** What could not be loaded, as a sentence for the learner. */
  message: string;
  onRetry: () => void;
  /** Where the parent places it. */
  className?: string;
}
