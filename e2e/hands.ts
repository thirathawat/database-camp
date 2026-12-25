import { expect, type Locator, type Page } from '@playwright/test';

/** How a test works the controls: by pointer or by keyboard alone. */
export interface Hand {
  choose(list: Locator, label: string): Promise<void>;
  check(box: Locator): Promise<void>;
  press(control: Locator): Promise<void>;
}

export const pointer: Hand = {
  choose: async (list, label) => {
    await list.selectOption({ label });
  },
  check: (box) => box.check(),
  press: (control) => control.click(),
};

const MAX_TABS = 200;

/**
 * Moves the focus to a control with Tab and Shift+Tab. A group of radio buttons
 * is one stop, so with `isGroupEnough` any button of the group counts.
 */
export async function tabTo(
  page: Page,
  control: Locator,
  { isGroupEnough = false } = {},
): Promise<void> {
  await control.waitFor();
  for (let presses = 0; presses <= MAX_TABS; presses += 1) {
    const direction = await control.evaluate((element, isGroup) => {
      const focused = document.activeElement;
      const isSameGroup =
        isGroup &&
        focused instanceof HTMLInputElement &&
        focused.name === (element as HTMLInputElement).name;
      if (focused === element || isSameGroup) {
        return 0;
      }
      const isPast =
        focused !== null &&
        focused !== document.body &&
        element.compareDocumentPosition(focused) &
          Node.DOCUMENT_POSITION_FOLLOWING;
      return isPast ? -1 : 1;
    }, isGroupEnough);
    if (direction === 0) {
      return;
    }
    await page.keyboard.press(direction > 0 ? 'Tab' : 'Shift+Tab');
  }
  throw new Error(`Tab never reached ${control}`);
}

async function pressTimes(page: Page, key: string, times: number) {
  for (let press = 0; press < times; press += 1) {
    await page.keyboard.press(key);
  }
}

export function keyboard(page: Page): Hand {
  return {
    // Arrow keys change a closed list in headless Chromium. Typing does not
    // work for Thai, which the browser receives as text without key presses.
    async choose(list, label) {
      await tabTo(page, list);
      const steps = await list.evaluate((element, wanted) => {
        const select = element as HTMLSelectElement;
        const index = [...select.options].findIndex(
          (option) => option.label === wanted,
        );
        return index < 0 ? undefined : index - select.selectedIndex;
      }, label);
      if (steps === undefined) {
        throw new Error(`the list has no option "${label}"`);
      }
      await pressTimes(
        page,
        steps > 0 ? 'ArrowDown' : 'ArrowUp',
        Math.abs(steps),
      );
      await expect(list.locator('option:checked')).toHaveText(label);
      await expect(list).toBeFocused();
    },
    async check(box) {
      const isRadio = (await box.getAttribute('type')) === 'radio';
      await tabTo(page, box, { isGroupEnough: isRadio });
      if (isRadio) {
        for (let presses = 0; presses < MAX_TABS; presses += 1) {
          if (
            await box.evaluate((element) => element === document.activeElement)
          ) {
            break;
          }
          await page.keyboard.press('ArrowDown');
        }
      }
      if (!(await box.isChecked())) {
        await page.keyboard.press('Space');
      }
      await expect(box).toBeChecked();
    },
    async press(control) {
      await tabTo(page, control);
      await page.keyboard.press('Enter');
    },
  };
}
