export interface TextOption {
  value: string;
  label: string;
}

export interface TextSelectProps {
  /** Empty while nothing is chosen. */
  value: string;
  options: TextOption[];
  onValueChange: (value: string) => void;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  id?: string;
  /** Where the parent places it. */
  className?: string;
}
