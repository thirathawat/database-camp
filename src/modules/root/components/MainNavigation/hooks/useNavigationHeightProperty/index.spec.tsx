import { render } from '@testing-library/react';
import { useRef } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('useNavigationHeightProperty()', async () => {
  const observeSpy = vi.fn();
  const disconnectSpy = vi.fn();
  let resize: () => void = () => {};

  const { default: useNavigationHeightProperty } = await import('.');

  function Navigation({ isThere = true }: { isThere?: boolean }) {
    const navigationRef = useRef<HTMLElement>(null);
    useNavigationHeightProperty(navigationRef);
    return isThere ? <nav ref={navigationRef} /> : null;
  }

  const height = () =>
    document.documentElement.style.getPropertyValue('--navigation-height');

  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(onResize: () => void) {
          resize = onResize;
        }
        observe = observeSpy;
        disconnect = disconnectSpy;
      },
    );
  });

  describe('normal behavior', () => {
    it('should keep the property as high as the navigation', () => {
      vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(
        68,
      );
      const { container, unmount } = render(<Navigation />);
      expect(observeSpy).toHaveBeenCalledExactlyOnceWith(
        container.querySelector('nav'),
      );

      resize();
      expect(height()).toBe('68px');
      unmount();

      expect(disconnectSpy).toHaveBeenCalledOnce();
      expect(height()).toBe('');
    });
  });

  describe('there is no element', () => {
    it('should observe nothing', () => {
      render(<Navigation isThere={false} />);

      expect(observeSpy).not.toHaveBeenCalled();
    });
  });
});
