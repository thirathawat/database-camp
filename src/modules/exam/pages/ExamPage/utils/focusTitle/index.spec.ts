import { beforeEach, describe, expect, it } from 'vitest';

describe('focusTitle()', async () => {
  const { default: focusTitle } = await import('.');

  const find = (selector: string) =>
    document.querySelector(selector) as HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = `
      <a href="#elsewhere">elsewhere</a>
      <div tabindex="-1"><h1 tabindex="-1">title</h1></div>
    `;
  });

  it('should give the focus to the title when nothing has it', () => {
    (document.activeElement as HTMLElement).blur();

    focusTitle(find('h1'));

    expect(document.activeElement).toBe(find('h1'));
  });

  it('should take the focus from the part that holds the title', () => {
    find('div').focus();

    focusTitle(find('h1'));

    expect(document.activeElement).toBe(find('h1'));
  });

  it('should leave the focus where it is when the learner moved on', () => {
    find('a').focus();

    focusTitle(find('h1'));

    expect(document.activeElement).toBe(find('a'));
  });

  it('should do nothing when the title goes away', () => {
    expect(() => focusTitle(null)).not.toThrow();
  });
});
