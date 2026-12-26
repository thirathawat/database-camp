import { expect, type Page } from '@playwright/test';

/**
 * Doubles the text the way the font size of the browser does, which also moves
 * the breakpoints that are written in rem.
 */
export async function enlargeText(page: Page): Promise<void> {
  const session = await page.context().newCDPSession(page);
  await session.send('Page.enable');
  await session.send('Page.setFontSizes', {
    fontSizes: { standard: 32, fixed: 26 },
  });
  await expectDoubledText(page);
}

export async function expectDoubledText(page: Page): Promise<void> {
  await expect(page.locator('html')).toHaveCSS('font-size', '32px');
}

export async function expectNoSidewaysScroll(page: Page): Promise<void> {
  const width = page.viewportSize()?.width ?? 0;
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(width);
  await expect.poll(() => findCutOffElements(page)).toEqual([]);
}

/**
 * The elements that cut their own content off at the side, which the width of
 * the page does not show. What is hidden on purpose is left out.
 */
function findCutOffElements(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('body *')].flatMap((element) => {
      const { overflowX, clipPath } = getComputedStyle(element);
      const isCutOff =
        (overflowX === 'hidden' || overflowX === 'clip') &&
        element.scrollWidth > element.clientWidth;
      // Read aloud but not seen, or decoration. A text field scrolls its value
      // as the learner moves through it.
      const isMeant =
        clipPath === 'inset(50%)' ||
        element.closest('[aria-hidden=true]') !== null ||
        element instanceof HTMLInputElement;
      if (!isCutOff || isMeant) {
        return [];
      }
      const name = element.textContent?.slice(0, 60);
      return [`${element.tagName.toLowerCase()} "${name}"`];
    }),
  );
}

/** The controls on the page that are lower than 48px, by their names. */
export function findLowControls(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLElement>(
        'a[href], button, select, textarea, input:not([type=hidden])',
      ),
    ].flatMap((control) => {
      // The label of a radio button or checkbox takes the press too.
      const target = control.matches('[type=radio], [type=checkbox]')
        ? (control.closest('label') ?? control)
        : control;
      const { width, height } = target.getBoundingClientRect();
      if (!control.checkVisibility() || width === 0 || height >= 47.5) {
        return [];
      }
      const name = control.getAttribute('aria-label') ?? target.textContent;
      return [
        `${control.tagName.toLowerCase()} "${name}" ${Math.round(height)}px`,
      ];
    }),
  );
}

/**
 * Marks the focused control as visited and says whether it was before, how many
 * radio buttons share its stop, and whether a bar at the bottom covers it: the
 * navigation, or the save button of a form.
 */
function visitFocusedControl(page: Page) {
  return page.evaluate(() => {
    const control = document.activeElement;
    if (!control || control === document.body) {
      return undefined;
    }
    const isVisited = control.hasAttribute('data-e2e-visited');
    control.setAttribute('data-e2e-visited', '');
    const target = control.matches('[type=radio], [type=checkbox]')
      ? (control.closest('label') ?? control)
      : control;
    const bars = [
      ...document.querySelectorAll('nav[aria-label="เมนูหลัก"], form > *'),
    ].filter((bar) => {
      const { position } = getComputedStyle(bar);
      return (
        (position === 'fixed' || position === 'sticky') &&
        !bar.contains(control)
      );
    });
    const place = target.getBoundingClientRect();
    const isCovered = bars.some((bar) => {
      const { top, bottom } = bar.getBoundingClientRect();
      const isNavigation = bar.matches('nav');
      // The browser moves a text area only as far as the line that is written,
      // which is the first one here.
      const height =
        control.matches('textarea') && !isNavigation
          ? Math.min(place.height, 48)
          : place.height;
      // Below the navigation is out of the window.
      const isPast = !isNavigation && place.top >= bottom;
      // What is taller than the room above the bar has to start there.
      return height <= top
        ? place.top + height > top + 0.5 && !isPast
        : place.top >= top && !isPast;
    });
    let covered: string | undefined;
    if (isCovered) {
      const name = control.getAttribute('aria-label') ?? target.textContent;
      covered = `${control.tagName.toLowerCase()} "${name?.slice(0, 60)}"`;
    }
    const groupSize =
      control instanceof HTMLInputElement && control.type === 'radio'
        ? document.getElementsByName(control.name).length
        : 1;
    return { isVisited, groupSize, covered };
  });
}

/** The names of the controls that the keyboard should reach and has not. */
function findUnvisitedControls(page: Page) {
  return page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLElement>(
        'a[href], button, select, textarea, input, summary, [tabindex]',
      ),
    ]
      .filter(
        (control) =>
          control.tabIndex >= 0 &&
          !control.matches(':disabled, [type=hidden]') &&
          !control.closest('[inert]') &&
          control.checkVisibility({ visibilityProperty: true }) &&
          !control.hasAttribute('data-e2e-visited'),
      )
      .map((control) => {
        const name =
          control.getAttribute('aria-label') ?? control.textContent ?? '';
        return `${control.tagName.toLowerCase()} "${name.slice(0, 60)}"`;
      }),
  );
}

const MAX_STOPS = 200;

/**
 * Moves through the page with the keyboard and returns the controls that a bar
 * at the bottom covers, those that were never reached, and how many stops
 * there were.
 */
export async function moveThroughControls(
  page: Page,
): Promise<{ covered: string[]; unvisited: string[]; stopCount: number }> {
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    document.body.tabIndex = -1;
    document.body.focus();
    document.body.removeAttribute('tabindex');
  });
  const covered: string[] = [];
  let stopCount = 0;
  while (stopCount < MAX_STOPS) {
    await page.keyboard.press('Tab');
    const stop = await visitFocusedControl(page);
    if (!stop || stop.isVisited) {
      break;
    }
    stopCount += 1;
    if (stop.covered) {
      covered.push(stop.covered);
    }
    for (let next = 1; next < stop.groupSize; next += 1) {
      await page.keyboard.press('ArrowDown');
      const radio = await visitFocusedControl(page);
      if (radio?.covered) {
        covered.push(radio.covered);
      }
    }
  }
  return { covered, unvisited: await findUnvisitedControls(page), stopCount };
}
