export interface LeaveGuardProps {
  /** Whether leaving would lose something. */
  isActive: boolean;
  /** The address of what is edited: its own pages can be opened freely. */
  scope?: string;
}
