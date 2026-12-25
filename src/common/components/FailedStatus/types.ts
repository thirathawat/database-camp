/** Props of the failed state of something that was being loaded. */
export interface FailedStatusProps {
  /** What could not be loaded, as a sentence for the learner. */
  message: string;
  onRetry: () => void;
  /** Whether it is being tried again; the button stays and says so. */
  isRetrying?: boolean;
  /** Where the parent places it. */
  className?: string;
}
