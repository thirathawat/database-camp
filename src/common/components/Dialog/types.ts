import type { ReactNode } from 'react';

/** Props of the dialog, which is open for as long as it is rendered. */
export interface DialogProps {
  title: string;
  children: ReactNode;
  /** The owner answers by no longer rendering the dialog. */
  onClose: () => void;
  /** Names what closing means when the dialog asks something. */
  closeLabel?: string;
  /** Buttons beside the one that closes the dialog. */
  actions?: ReactNode;
  /** Where the parent places it. */
  className?: string;
}
