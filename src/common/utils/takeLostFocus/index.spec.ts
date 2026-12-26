import { describe, expect, it, onTestFinished, vi } from 'vitest';

describe('takeLostFocus()', async () => {
  const { default: takeLostFocus } = await import('.');

  const add = <Tag extends keyof HTMLElementTagNameMap>(
    tag: Tag,
    parent: HTMLElement = document.body,
  ) => {
    const element = parent.appendChild(document.createElement(tag));
    element.tabIndex = -1;
    onTestFinished(() => element.remove());
    return element;
  };

  it('should focus an element while the body has the focus', () => {
    const element = add('p');

    takeLostFocus(element);

    expect(document.activeElement).toBe(element);
  });

  it('should focus an element while what holds it has the focus', () => {
    const main = add('main');
    const element = add('p', main);
    main.focus();

    takeLostFocus(element);

    expect(document.activeElement).toBe(element);
  });

  it('should bring an element that takes the focus into view', () => {
    const element = add('p');
    const scrollSpy = vi.spyOn(element, 'scrollIntoView');

    takeLostFocus(element);

    expect(scrollSpy).toHaveBeenCalledOnce();
  });

  it('should leave a focus that is elsewhere', () => {
    const elsewhere = add('button');
    const element = add('p');
    elsewhere.focus();

    takeLostFocus(element);

    expect(document.activeElement).toBe(elsewhere);
  });

  it('should do nothing once the element is gone', () => {
    takeLostFocus(null);

    expect(document.activeElement).toBe(document.body);
  });
});
