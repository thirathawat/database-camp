import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('useHasElapsed()', async () => {
  const { default: useHasElapsed } = await import('.');

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('normal behavior', () => {
    it('should turn true only once the time has passed', () => {
      const { result } = renderHook(() => useHasElapsed(400));
      act(() => vi.advanceTimersByTime(399));
      expect(result.current).toBe(false);

      act(() => vi.advanceTimersByTime(1));

      expect(result.current).toBe(true);
    });

    it('should leave no timer behind when unmounted', () => {
      const { unmount } = renderHook(() => useHasElapsed(400));

      unmount();

      expect(vi.getTimerCount()).toBe(0);
    });
  });
});
