import { afterEach, describe, expect, it, vi } from 'vitest';

describe('focusUnlessMovedOn()', async () => {
  const { default: focusUnlessMovedOn } = await import('.');

  const setUp = () => {
    document.body.innerHTML =
      '<div id="origin"><button>เปิด</button></div><input><p tabindex="-1">ผล</p>';
    return {
      origin: document.querySelector('#origin') as HTMLElement,
      button: document.querySelector('button') as HTMLButtonElement,
      input: document.querySelector('input') as HTMLInputElement,
      target: document.querySelector('p') as HTMLParagraphElement,
    };
  };

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('should focus the target when the focus was lost', () => {
    const { target, origin } = setUp();

    focusUnlessMovedOn({ target, origin });

    expect(document.activeElement).toBe(target);
  });

  it('should focus the target when the focus is still in the origin', () => {
    const { target, origin, button } = setUp();
    button.focus();

    focusUnlessMovedOn({ target, origin });

    expect(document.activeElement).toBe(target);
  });

  it('should bring the target into view when taking it from the origin', () => {
    const { target, origin, button } = setUp();
    button.focus();
    const scrollSpy = vi.spyOn(target, 'scrollIntoView');

    focusUnlessMovedOn({ target, origin });

    expect(scrollSpy).toHaveBeenCalledOnce();
  });

  it.each([true, false])(
    'should leave the focus when the learner is elsewhere, with an origin: %s',
    (hasOrigin) => {
      const { target, origin, input } = setUp();
      input.focus();

      focusUnlessMovedOn({ target, origin: hasOrigin ? origin : undefined });

      expect(document.activeElement).toBe(input);
    },
  );
});
