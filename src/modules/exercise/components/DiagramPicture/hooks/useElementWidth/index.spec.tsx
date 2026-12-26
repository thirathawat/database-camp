import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import useElementWidth from '.';

function Probe() {
  const { ref, width } = useElementWidth<HTMLDivElement>();
  return <div ref={ref}>{width}</div>;
}

describe('useElementWidth()', () => {
  it('should know the width before the observer reports it', () => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 0, 320, 0),
    );

    render(<Probe />);

    expect(screen.getByText('320')).toBeDefined();
  });

  it('should follow the width of the element and stop on unmount', () => {
    let resize: ResizeObserverCallback = () => undefined;
    const observeSpy = vi.fn();
    const disconnectSpy = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: ResizeObserverCallback) {
          resize = callback;
        }
        observe = observeSpy;
        disconnect = disconnectSpy;
      },
    );
    const { container, unmount } = render(<Probe />);
    expect(observeSpy).toHaveBeenCalledExactlyOnceWith(container.firstChild);

    act(() =>
      resize(
        [{ contentRect: { width: 320 } }] as ResizeObserverEntry[],
        {} as ResizeObserver,
      ),
    );

    expect(screen.getByText('320')).toBeDefined();
    unmount();
    expect(disconnectSpy).toHaveBeenCalledOnce();
  });
});
