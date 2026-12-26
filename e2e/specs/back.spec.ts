import { expect, test, type Locator, type Page } from '@playwright/test';
import { readActivity } from 'e2e/content';
import { answerActivity, register } from 'e2e/learner';

const scrollPosition = (page: Page) =>
  page.evaluate(() => Math.round(window.scrollY));

const title = (page: Page) => page.getByRole('heading', { level: 1 });

const lastLesson = (page: Page) => page.locator('a[href^="/lessons/"]').last();

const loading = (page: Page) =>
  page.getByRole('status').filter({ hasText: 'กำลังโหลด' });

/** Follows a link and tells how far down the page it was left. */
async function followFrom(page: Page, link: Locator): Promise<number> {
  await link.evaluate((element) =>
    element.addEventListener(
      'click',
      () => {
        document.body.dataset['leftAt'] = String(Math.round(window.scrollY));
      },
      { once: true },
    ),
  );
  await link.click();
  return page.evaluate(() => Number(document.body.dataset['leftAt']));
}

/** Keeps the replies with the course back until they are let through. */
async function holdCourse(page: Page): Promise<() => void> {
  let release = () => {};
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/api/course', async (route) => {
    await released;
    await route.continue();
  });
  return release;
}

/** Opens a lesson from near the end of the course. */
async function openLastLesson(page: Page): Promise<number> {
  await register(page.request);
  await page.goto('/course');
  const left = await followFrom(page, lastLesson(page));
  await expect(page).toHaveURL(/\/lessons\//);
  await expect(title(page)).toBeFocused();
  expect(left).toBeGreaterThan(0);
  await expect.poll(() => scrollPosition(page)).toBe(0);
  return left;
}

test('should put the course back where it was, also when it comes late', async ({
  page,
}) => {
  const left = await openLastLesson(page);
  const release = await holdCourse(page);

  await page.goBack();
  await expect(loading(page)).toBeVisible();
  expect(await scrollPosition(page)).toBe(0);
  release();

  await expect.poll(() => scrollPosition(page)).toBe(left);
  await expect(title(page)).toBeFocused();

  await page.goForward();
  await expect(page).toHaveURL(/\/lessons\//);
  await expect.poll(() => scrollPosition(page)).toBe(0);
  await page.goBack();
  await expect.poll(() => scrollPosition(page)).toBe(left);

  await page.reload();
  await expect.poll(() => scrollPosition(page)).toBe(left);
});

test('should leave the learner where they are when they act while it loads', async ({
  page,
}) => {
  await openLastLesson(page);
  const release = await holdCourse(page);

  await page.goBack();
  await expect(loading(page)).toBeVisible();
  await page.keyboard.press('Escape');
  release();

  await expect(lastLesson(page)).toBeAttached();
  // A restore waits for the fonts, so by now it would have happened.
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((done) => requestAnimationFrame(done));
  });
  expect(await scrollPosition(page)).toBe(0);
});

test('should go as far as a course that got shorter reaches', async ({
  page,
}) => {
  const left = await openLastLesson(page);
  await page.route('**/api/course', async (route) => {
    const response = await route.fetch();
    const course = (await response.json()) as { topics: unknown[] };
    await route.fulfill({
      response,
      json: { ...course, topics: course.topics.slice(0, 2) },
    });
  });

  await page.goBack();

  await expect
    .poll(() =>
      page.evaluate(
        () =>
          window.scrollY > 0 &&
          Math.abs(
            document.documentElement.scrollHeight -
              window.innerHeight -
              window.scrollY,
          ) < 1,
      ),
    )
    .toBe(true);
  expect(await scrollPosition(page)).toBeLessThan(left);
});

test('should put a review back below the picture that it draws', async ({
  page,
}) => {
  await register(page.request);
  // A diagram is reviewed only after the learner has drawn their own.
  await answerActivity(
    page.request,
    readActivity('second-and-third-normal-form', 'clinic-3nf'),
  );
  await page.goto(
    '/lessons/second-and-third-normal-form/activities/review-clinic-3nf',
  );
  // Drawn once the page knows its width.
  const picture = page.locator('main div[aria-hidden="true"] > svg').first();
  await expect(picture).toBeVisible();
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await picture.evaluate((element) =>
    window.scrollBy(0, Math.round(element.getBoundingClientRect().bottom)),
  );
  const left = await scrollPosition(page);
  expect(left).toBeGreaterThan(0);

  await page.reload();
  await expect.poll(() => scrollPosition(page)).toBe(left);

  await page
    .getByRole('navigation', { name: 'เมนูหลัก' })
    .getByRole('link', { name: 'อันดับ' })
    .click();
  await expect(page).toHaveURL(/\/leaderboard$/);
  await page.goBack();
  await expect(picture).toBeVisible();
  await expect.poll(() => scrollPosition(page)).toBe(left);
});
