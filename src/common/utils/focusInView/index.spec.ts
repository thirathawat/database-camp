import { afterEach, describe, expect, it, vi } from 'vitest';

describe('focusInView()', async () => {
  const { default: focusInView } = await import('.');

  const addButton = () =>
    document.body.appendChild(document.createElement('button'));

  afterEach(() => document.body.replaceChildren());

  it('should do nothing without an element', () => {
    expect(() => focusInView(null)).not.toThrow();
  });

  it('should give an element the focus and leave its tab order', () => {
    const button = addButton();
    const focusSpy = vi.spyOn(button, 'focus');

    focusInView(button);

    expect(document.activeElement).toBe(button);
    expect(button.hasAttribute('tabindex')).toBe(false);
    expect(focusSpy).toHaveBeenCalledExactlyOnceWith();
  });

  it('should bring all of the element into view once it has the focus', () => {
    const button = addButton();
    const focusSpy = vi.spyOn(button, 'focus');
    const scrollSpy = vi.spyOn(button, 'scrollIntoView');

    focusInView(button);

    expect(scrollSpy).toHaveBeenCalledExactlyOnceWith({ block: 'nearest' });
    expect(focusSpy.mock.invocationCallOrder[0]).toBeLessThan(
      scrollSpy.mock.invocationCallOrder[0] ?? 0,
    );
  });
});
