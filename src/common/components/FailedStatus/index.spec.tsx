import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { RefObject } from 'react';
import { describe, expect, it, vi } from 'vitest';

describe('<FailedStatus />', async () => {
  const onRetrySpy = vi.fn();
  const useFocusHandoverSpy =
    vi.fn<(ref: RefObject<HTMLElement | null>) => void>();
  vi.doMock('common/hooks/useFocusHandover', () => ({
    default: useFocusHandoverSpy,
  }));

  const { default: FailedStatus } = await import('.');

  const defaultProps = {
    message: 'โหลดบทเรียนไม่สำเร็จ',
    onRetry: onRetrySpy,
  };

  describe('normal behavior', () => {
    describe('display', () => {
      it('should announce what could not be loaded', () => {
        render(<FailedStatus {...defaultProps} />);

        expect(screen.getByRole('alert').textContent).toContain(
          'โหลดบทเรียนไม่สำเร็จ',
        );
      });
    });

    describe('event', () => {
      it('should call onRetry() when click the button to try again', async () => {
        const user = userEvent.setup();
        render(<FailedStatus {...defaultProps} />);

        await user.click(screen.getByRole('button', { name: 'ลองอีกครั้ง' }));

        expect(onRetrySpy).toHaveBeenCalledOnce();
      });
    });
  });

  describe('it goes away', () => {
    describe('display', () => {
      it('should see to the focus inside the whole status', () => {
        render(<FailedStatus {...defaultProps} />);

        expect(useFocusHandoverSpy.mock.lastCall?.[0].current).toBe(
          screen.getByRole('alert'),
        );
      });
    });
  });

  describe('it is loading again', () => {
    describe('display', () => {
      it('should say on the button that it is working', () => {
        render(<FailedStatus {...defaultProps} isRetrying />);

        expect(
          screen.getByRole('button', { name: 'กำลังลองอีกครั้ง' }),
        ).toBeTruthy();
        expect(screen.getByRole('alert').textContent).toContain(
          'โหลดบทเรียนไม่สำเร็จ',
        );
      });
    });

    describe('event', () => {
      it('should not call onRetry() when click the button', async () => {
        const user = userEvent.setup();
        render(<FailedStatus {...defaultProps} isRetrying />);

        await user.click(screen.getByRole('button', { name: 'กำลังลองอีกครั้ง' }));

        expect(onRetrySpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('class name is given', () => {
    describe('display', () => {
      it('should keep it on the status', () => {
        render(<FailedStatus {...defaultProps} className="extra" />);

        expect(screen.getByRole('alert').classList).toContain('extra');
      });
    });
  });
});
