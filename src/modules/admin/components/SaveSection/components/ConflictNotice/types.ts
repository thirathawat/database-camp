export interface ConflictNoticeProps {
  /** What the document is called. */
  name: string;
  /** Replaces what was entered with the latest version. */
  onDiscard: () => Promise<void>;
}
