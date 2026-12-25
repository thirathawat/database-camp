export interface AssignmentFieldProps {
  id: string;
  /** What each gets one text. */
  items: string[];
  options: string[];
  /** The text of each item, in their order. */
  values: string[];
  onValuesChange: (values: string[]) => void;
}
