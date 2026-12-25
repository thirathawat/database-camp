import { afterEach, describe, expect, it, vi } from 'vitest';

describe('focusWithoutScroll()', async () => {
  const { default: focusWithoutScroll } = await import('.');

  afterEach(() => document.body.replaceChildren());

  it('should let an element take the focus without scrolling to it', () => {
    const title = document.body.appendChild(document.createElement('h1'));
    const focusSpy = vi.spyOn(title, 'focus');

    focusWithoutScroll(title);

    expect(document.activeElement).toBe(title);
    expect(title.getAttribute('tabindex')).toBe('-1');
    expect(focusSpy).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
  });
});
