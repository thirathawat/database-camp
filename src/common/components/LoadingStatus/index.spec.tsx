import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('<LoadingStatus />', async () => {
  const useHasElapsedSpy = vi.fn<(delayMs: number) => boolean>();
  vi.doMock('./hooks/useHasElapsed', () => ({ default: useHasElapsedSpy }));

  const { default: LoadingStatus } = await import('.');

  describe('400 ms have not passed', () => {
    beforeEach(() => {
      useHasElapsedSpy.mockReturnValue(false);
    });

    describe('display', () => {
      it('should hold an empty status that waits 400 ms', () => {
        render(<LoadingStatus />);

        expect(screen.getByRole('status').textContent).toBe('');
        expect(useHasElapsedSpy).toHaveBeenCalledExactlyOnceWith(400);
      });
    });
  });

  describe('400 ms have passed', () => {
    beforeEach(() => {
      useHasElapsedSpy.mockReturnValue(true);
    });

    describe('display', () => {
      it('should say that it is loading', () => {
        render(<LoadingStatus />);

        expect(screen.getByRole('status').textContent).toBe('กำลังโหลด');
      });
    });
  });

  describe('class name is given', () => {
    describe('display', () => {
      it('should keep it on the status', () => {
        useHasElapsedSpy.mockReturnValue(false);

        render(<LoadingStatus className="extra" />);

        expect(screen.getByRole('status').classList).toContain('extra');
      });
    });
  });
});
