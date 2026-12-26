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

  it('should focus the target when the focus was lost to the body', () => {
    const { target } = setUp();

    focusUnlessMovedOn({ target });

    expect(document.activeElement).toBe(target);
  });

  // NOTE: Where WebKit leaves the focus of a control that was tapped.
  it('should focus the target when the focus is on what holds it', () => {
    document.body.innerHTML =
      '<main tabindex="-1"><p tabindex="-1">ผล</p></main>';
    const target = document.querySelector('p') as HTMLParagraphElement;
    document.querySelector('main')?.focus();

    focusUnlessMovedOn({ target });

    expect(document.activeElement).toBe(target);
  });

  it('should lay the page out before focusing, or WebKit does not scroll', () => {
    const { target } = setUp();
    const layOutSpy = vi.spyOn(target, 'getBoundingClientRect');
    const focusSpy = vi.spyOn(target, 'focus');

    focusUnlessMovedOn({ target });

    expect(layOutSpy.mock.invocationCallOrder[0]).toBeLessThan(
      focusSpy.mock.invocationCallOrder[0] ?? 0,
    );
  });

  it('should focus the target when the focus is still in the origin', () => {
    const { target, origin, button } = setUp();
    button.focus();

    focusUnlessMovedOn({ target, origin });

    expect(document.activeElement).toBe(target);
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
