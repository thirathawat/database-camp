import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('useModalDialog()', async () => {
  const { default: useModalDialog } = await import('.');

  const Harness = () => {
    const { dialogRef, titleRef } = useModalDialog();
    return (
      <dialog ref={dialogRef}>
        <h2 ref={titleRef} tabIndex={-1}>
          เรื่องราว
        </h2>
      </dialog>
    );
  };

  describe('normal behavior', () => {
    it('should open the dialog as a modal and focus its title', () => {
      render(<Harness />);

      const title = screen.getByRole('heading', { name: 'เรื่องราว' });
      expect(screen.getByRole('dialog')).toHaveProperty('open', true);
      expect(document.activeElement).toBe(title);
    });

    it('should close the dialog and focus its opener again when unmounted', () => {
      const { rerender } = render(<button type="button">เปิด</button>);
      const opener = screen.getByRole('button');
      opener.focus();
      rerender(
        <>
          <button type="button">เปิด</button>
          <Harness />
        </>,
      );
      const dialog = screen.getByRole<HTMLDialogElement>('dialog');

      rerender(<button type="button">เปิด</button>);

      expect(dialog.open).toBe(false);
      expect(document.activeElement).toBe(opener);
    });
  });
});
