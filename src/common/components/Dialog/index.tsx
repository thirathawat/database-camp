import { useId, type SyntheticEvent } from 'react';
import Button from 'common/components/Button';
import { CLOSE } from 'common/locales';
import useModalDialog from './hooks/useModalDialog';
import styles from './styles.module.css';
import type { DialogProps } from './types';

export default function Dialog({
  children,
  title,
  onClose,
  closeLabel = CLOSE,
  actions,
  className = '',
}: DialogProps) {
  const { dialogRef, titleRef } = useModalDialog();
  const titleId = useId();

  const handleCancel = (event: SyntheticEvent) => {
    event.preventDefault();
    onClose();
  };

  const handleClose = () => {
    // NOTE: The event comes late. StrictMode has opened the dialog again by then.
    if (dialogRef.current?.open) {
      return;
    }
    onClose();
  };

  return (
    <dialog
      className={`${styles.dialog} ${className}`}
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onClose={handleClose}
    >
      <h2 ref={titleRef} id={titleId} tabIndex={-1}>
        {title}
      </h2>
      {children}
      <div className={styles.actions}>
        <Button variant="soft" onClick={onClose}>
          {closeLabel}
        </Button>
        {actions}
      </div>
    </dialog>
  );
}
