import { expect, test, type Locator, type Page } from '@playwright/test';
import { readActivity } from 'e2e/content';
import { tabTo } from 'e2e/hands';
import { register } from 'e2e/learner';

/**
 * The contrast of a color of an element with the page behind it, by the WCAG 2
 * formula. A color that lets the page through counts as it looks on it.
 */
function contrast(element: Locator, property: 'color' | 'outlineColor') {
  return element.evaluate((node, name) => {
    const readColor = (color: string) => {
      const [red = 0, green = 0, blue = 0, alpha = 1] = (
        color.match(/[\d.]+/g) ?? []
      ).map(Number);
      return { channels: [red, green, blue], alpha };
    };
    const luminance = (channels: number[]) => {
      const [red = 0, green = 0, blue = 0] = channels
        .map((part) => part / 255)
        .map((part) =>
          part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4,
        );
      return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    };
    const canvas = document.createElement('div');
    canvas.style.backgroundColor = 'Canvas';
    document.body.append(canvas);
    const behind = readColor(getComputedStyle(canvas).backgroundColor).channels;
    canvas.remove();
    const { channels, alpha } = readColor(getComputedStyle(node)[name]);
    const back = luminance(behind);
    const front = luminance(
      channels.map(
        (part, index) => part * alpha + (behind[index] ?? 0) * (1 - alpha),
      ),
    );
    return (Math.max(front, back) + 0.05) / (Math.min(front, back) + 0.05);
  }, property);
}

/** The icon of a result, which stands right before its words. */
const resultIcon = (page: Page, words: string) =>
  page.getByText(words).locator('xpath=preceding-sibling::*[1]');

async function expectFocusOutline(control: Locator) {
  await expect(control).toHaveCSS('outline-style', 'solid');
  await expect(control).toHaveCSS('outline-width', '3px');
  expect(await contrast(control, 'outlineColor')).toBeGreaterThanOrEqual(3);
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`should tell right from wrong and show the focus in ${colorScheme} forced colors`, async ({
    page,
  }) => {
    const { exercise, points } = readActivity(
      'relational-keys',
      'find-the-foreign-key',
    );
    if (exercise.kind !== 'MULTIPLE_CHOICE') {
      throw new Error('the activity is not a multiple choice');
    }
    const option = (isCorrect: boolean) =>
      page.getByRole('radio', {
        name: exercise.options.find((each) => each.isCorrect === isCorrect)
          ?.text,
        exact: true,
      });
    const send = page.getByRole('button', { name: 'ส่งคำตอบ' });
    await page.emulateMedia({ forcedColors: 'active', colorScheme });
    await register(page.request);
    await page.goto('/lessons/relational-keys/activities/find-the-foreign-key');

    await tabTo(page, option(false), { isGroupEnough: true });
    await expectFocusOutline(page.locator(':focus'));
    await option(false).check();
    await tabTo(page, send);
    await expectFocusOutline(send);
    await page.keyboard.press('Enter');

    const wrong = 'ยังไม่ถูก ลองแก้แล้วส่งใหม่ได้ ไม่เสียแต้ม';
    await expect(page.getByText(wrong)).toBeVisible();
    await expect(resultIcon(page, wrong)).toBeVisible();
    expect(
      await contrast(resultIcon(page, wrong), 'color'),
    ).toBeGreaterThanOrEqual(3);
    const wrongShape = await resultIcon(page, wrong).innerHTML();

    await option(true).check();
    await send.click();

    const right = `ถูกต้อง ได้ ${points} แต้ม`;
    await expect(page.getByText(right)).toBeVisible();
    await expect(resultIcon(page, right)).toBeVisible();
    expect(
      await contrast(resultIcon(page, right), 'color'),
    ).toBeGreaterThanOrEqual(3);
    expect(await resultIcon(page, right).innerHTML()).not.toBe(wrongShape);
  });
}

test('should show the focus of a list, a key and a link in forced colors', async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await register(page.request);
  await page.goto('/lessons/data-redundancy/activities/split-the-course');
  const back = page.getByRole('link', { name: 'กลับไปคอร์สเรียน' });
  const list = page.getByRole('combobox', {
    name: 'course, ชื่อคอลัมน์ที่ 1',
  });
  const key = page.getByRole('checkbox', {
    name: 'course, คอลัมน์ที่ 1, Primary key',
  });

  await tabTo(page, back);
  await expectFocusOutline(back);
  await tabTo(page, list);
  await expectFocusOutline(list);
  await tabTo(page, key);
  // The box covers its face, which is what is seen and takes the outline.
  await expectFocusOutline(key.locator('xpath=following-sibling::*[1]'));
});
