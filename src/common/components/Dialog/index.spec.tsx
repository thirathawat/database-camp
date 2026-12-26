import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { UseModalDialogReturn } from './hooks/useModalDialog/types';

describe('<Dialog />', async () => {
  const onCloseSpy = vi.fn<() => void>();
  const useModalDialogSpy = vi.fn<() => UseModalDialogReturn>();
  vi.doMock('./hooks/useModalDialog', () => ({ default: useModalDialogSpy }));

  const { default: Dialog } = await import('.');

  const defaultProps = {
    title: 'เรื่องราว',
    onClose: onCloseSpy,
    children: <p>เนื้อหา</p>,
  };

  const createRefs = (): UseModalDialogReturn => ({
    dialogRef: { current: null },
    titleRef: { current: null },
  });

  // NOTE: Only the mocked hook opens the dialog, so queries include hidden ones.
  const dialog = () => screen.getByRole('dialog', { hidden: true });
  const title = () =>
    screen.getByRole('heading', { hidden: true, name: 'เรื่องราว' });

  beforeEach(() => {
    useModalDialogSpy.mockReturnValue(createRefs());
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show its children in a dialog named by its title', () => {
        render(<Dialog {...defaultProps} />);

        expect(dialog().getAttribute('aria-labelledby')).toBe(title().id);
        expect(dialog().contains(screen.getByText('เนื้อหา'))).toBe(true);
      });

      it('should give the dialog and its title to the dialog hook', () => {
        const refs = createRefs();
        useModalDialogSpy.mockReturnValue(refs);

        render(<Dialog {...defaultProps} />);

        expect(refs.dialogRef.current).toBe(dialog());
        expect(refs.titleRef.current).toBe(title());
        expect(title().getAttribute('tabindex')).toBe('-1');
      });
    });

    describe('event', () => {
      it('should call onClose() when click the close button', async () => {
        const user = userEvent.setup();
        render(<Dialog {...defaultProps} />);

        await user.click(
          screen.getByRole('button', { hidden: true, name: 'ปิด' }),
        );

        expect(onCloseSpy).toHaveBeenCalledOnce();
      });

      it('should call onClose() and leave closing to the owner when press Escape', () => {
        render(<Dialog {...defaultProps} />);

        // NOTE: jsdom does not turn Escape into the cancel event of a dialog.
        const event = new Event('cancel', { cancelable: true });
        fireEvent(dialog(), event);

        expect(event.defaultPrevented).toBe(true);
        expect(onCloseSpy).toHaveBeenCalledOnce();
      });

      // NOTE: A browser may close a dialog on repeated Escape without asking.
      it('should call onClose() when the browser closes the dialog', () => {
        render(<Dialog {...defaultProps} />);

        fireEvent(dialog(), new Event('close'));

        expect(onCloseSpy).toHaveBeenCalledOnce();
      });
    });
  });

  describe('dialog was closed and opened again at once', () => {
    describe('event', () => {
      it('should ignore the late close event', () => {
        render(<Dialog {...defaultProps} />);
        dialog().setAttribute('open', '');

        fireEvent(dialog(), new Event('close'));

        expect(onCloseSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('answers are given', () => {
    describe('display', () => {
      it('should put them after its own button, which can have another label', () => {
        render(
          <Dialog
            {...defaultProps}
            closeLabel="ไม่ลบ"
            actions={<button type="button">ลบ</button>}
          />,
        );

        expect(
          screen
            .getAllByRole('button', { hidden: true })
            .map((button) => button.textContent),
        ).toEqual(['ไม่ลบ', 'ลบ']);
      });
    });
  });

  describe('class name is given', () => {
    describe('display', () => {
      it('should keep it on the dialog', () => {
        render(<Dialog {...defaultProps} className="extra" />);

        expect(dialog().classList).toContain('extra');
      });
    });
  });
});
