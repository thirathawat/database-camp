export interface DeleteActivityPanelProps {
  /** Names the activity in the question; empty when it has none yet. */
  title: string;
  onDelete: () => void;
}
