import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { becomeAdmin, changeTopic, createTopic } from 'e2e/admin';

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

test('should add, edit and delete a topic', async ({ page }) => {
  await becomeAdmin(page.request);
  await page.goto('/admin/topics/new');
  const title = `Index ${randomUUID().slice(0, 8)}`;
  await page.getByLabel('ชื่อหัวข้อ').fill(title);
  await page.getByRole('button', { name: 'สร้างหัวข้อ' }).click();
  await expect(page.getByText(`เพิ่มหัวข้อ “${title}” แล้ว`)).toBeVisible();

  await page.getByRole('link', { name: `แก้ไขหัวข้อ ${title}` }).click();
  await page.getByLabel('ชื่อหัวข้อ').fill(`${title} 2`);
  await page.getByRole('link', { name: 'กลับไปจัดการเนื้อหา' }).click();
  await page.getByRole('button', { name: 'อยู่หน้านี้ต่อ' }).click();
  await page.getByRole('button', { name: 'บันทึกหัวข้อ' }).click();
  await expect(page.getByText('บันทึกหัวข้อแล้ว')).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('ชื่อหัวข้อ')).toHaveValue(`${title} 2`);

  await page.getByRole('button', { name: 'ลบหัวข้อ' }).click();
  await page.getByRole('button', { name: 'ลบหัวข้อนี้ถาวร' }).click();
  await expect(page.getByRole('status')).toHaveText(`ลบหัวข้อ “${title} 2” แล้ว`);
  await expect(
    page.getByRole('link', { name: `แก้ไขหัวข้อ ${title} 2` }),
  ).toHaveCount(0);
});

test('should keep an edit when somebody else saved first', async ({ page }) => {
  await becomeAdmin(page.request);
  const topicId = await createTopic(page.request);
  await page.goto(`/admin/topics/${topicId}`);
  await page.getByLabel('ชื่อหัวข้อ').fill('Mine');
  await changeTopic(page.request, topicId, 'Theirs');

  await page.getByRole('button', { name: 'บันทึกหัวข้อ' }).click();

  await expect(page.getByRole('alert')).toContainText('บันทึกไม่ได้');
  await expect(page.getByLabel('ชื่อหัวข้อ')).toHaveValue('Mine');
  await page.getByRole('button', { name: 'ทิ้งสิ่งที่ฉันแก้' }).click();
  await page.getByRole('button', { name: 'ทิ้งแล้วเปิดฉบับล่าสุด' }).click();
  await expect(page.getByLabel('ชื่อหัวข้อ')).toHaveValue('Theirs');
});
