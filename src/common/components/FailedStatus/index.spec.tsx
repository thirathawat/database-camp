import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { ButtonProps } from 'common/components/Button/types';

describe('<FailedStatus />', async () => {
  const onRetrySpy = vi.fn();
  const ButtonSpy = vi.fn<(props: ButtonProps) => ReactNode>(
    ({ children, onClick }) => (
      <button type="button" onClick={onClick}>
        {children}
      </button>
    ),
  );
  vi.doMock('common/components/Button', () => ({ default: ButtonSpy }));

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

  describe('class name is given', () => {
    describe('display', () => {
      it('should keep it on the status', () => {
        render(<FailedStatus {...defaultProps} className="extra" />);

        expect(screen.getByRole('alert').classList).toContain('extra');
      });
    });
  });
});
