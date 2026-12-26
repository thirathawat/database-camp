import { expect, test } from '@playwright/test';
import { becomeAdmin } from 'e2e/admin';

test('should keep the pressed button above the navigation when a message pushes it down', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 667 });
  await becomeAdmin(page.request);
  await page.goto('/admin/topics/new');
  await page.getByLabel('ชื่อหัวข้อ').fill('Index');
  await page.route('**/api/admin/topics', (route) => route.abort());

  await page.getByRole('button', { name: 'สร้างหัวข้อ' }).click();

  const navigation = page.getByRole('navigation', { name: 'เมนูหลัก' });
  const retry = page.getByRole('button', { name: 'ลองอีกครั้ง' });
  await expect
    .poll(async () => {
      const [button, bar] = await Promise.all([
        retry.boundingBox(),
        navigation.boundingBox(),
      ]);
      return button && bar && button.y + button.height <= bar.y;
    })
    .toBe(true);
});
