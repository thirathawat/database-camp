import { expect, test } from '@playwright/test';
import { readActivity } from 'e2e/content';
import { register } from 'e2e/learner';
import { solve } from 'e2e/solve';

test('should keep the rest of a wrong answer while one part is changed', async ({
  page,
}) => {
  const { exercise, points } = readActivity(
    'database-and-dbms',
    'file-or-database',
  );
  if (exercise.kind !== 'GROUPING') {
    throw new Error('the activity is not a grouping');
  }
  const items = exercise.groups.flatMap(({ name, items }) =>
    items.map((item) => ({ item, group: name })),
  );
  const [changed, ...others] = items;
  const wrongGroup = exercise.groups.find(
    ({ name }) => name !== changed?.group,
  );
  if (!changed || !wrongGroup) {
    throw new Error('the activity has nothing to get wrong');
  }
  const list = (name: string) =>
    page.getByRole('combobox', { name, exact: true });
  const send = page.getByRole('button', { name: 'ส่งคำตอบ' });
  await register(page.request);
  await page.goto('/lessons/database-and-dbms/activities/file-or-database');

  await solve(page, exercise);
  await list(changed.item).selectOption({ label: wrongGroup.name });
  // Safari gives a button no focus when it is tapped.
  await send.press('Enter');

  await expect(
    page.getByRole('status').filter({ hasText: 'ยังไม่ถูก' }),
  ).toBeVisible();
  await expect(send).toBeFocused();
  for (const { item, group } of others) {
    await expect(list(item)).toHaveValue(group);
  }
  await list(changed.item).selectOption({ label: changed.group });
  await send.click();
  await expect(
    page.getByRole('status').filter({ hasText: `ถูกต้อง ได้ ${points} แต้ม` }),
  ).toBeVisible();
});
