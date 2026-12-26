import { expect, test } from '@playwright/test';
import { moveThroughControls } from 'e2e/layout';
import { register } from 'e2e/learner';

// Firefox also Tabs to links only when it is told to.
test.use({
  launchOptions: { firefoxUserPrefs: { 'accessibility.tabfocus': 7 } },
});

test.skip(
  ({ browserName }) => browserName === 'webkit',
  'Safari does not Tab to links',
);

test('should not leave a control under the navigation for the Tab key', async ({
  page,
}) => {
  await register(page.request);

  for (const activity of ['table-rules', 'which-is-a-relation']) {
    await page.goto(`/lessons/relation-tuple-attribute/activities/${activity}`);
    await expect(page.getByRole('button', { name: 'ส่งคำตอบ' })).toBeVisible();
    await page.evaluate(async () => {
      await document.fonts.ready;
    });

    const { covered, unvisited } = await moveThroughControls(page);

    expect(unvisited).toEqual([]);
    expect(covered).toEqual([]);
  }
});
