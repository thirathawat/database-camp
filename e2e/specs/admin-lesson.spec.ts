import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { becomeAdmin, createLesson, createTopic } from 'e2e/admin';

test('should start a lesson and write its text', async ({ page }) => {
  await becomeAdmin(page.request);
  const topicId = await createTopic(page.request);
  const title = `Index ${randomUUID().slice(0, 8)}`;
  await page.goto('/admin');
  await page.getByRole('link', { name: 'เพิ่มบทเรียน' }).click();
  await page.getByLabel('ชื่อบทเรียน').fill(title);
  await page.getByLabel('หัวข้อ', { exact: true }).selectOption(topicId);
  await page.getByRole('button', { name: 'สร้างแบบร่าง' }).click();

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
  await expect(page.getByText('แบบร่าง', { exact: true })).toBeVisible();
  await page.getByLabel('เนื้อหา', { exact: true }).fill('## ทำไมต้องมี index');
  await page.getByRole('button', { name: 'ดูตัวอย่างเนื้อหา' }).click();
  await expect(
    page.getByRole('heading', { name: 'ทำไมต้องมี index' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'บันทึกบทเรียน' }).click();
  await expect(page.getByText('บันทึกบทเรียนแล้ว')).toBeVisible();

  await page.getByRole('link', { name: 'กลับไปจัดการเนื้อหา' }).click();
  await page.getByRole('link', { name: `1. ${title}` }).click();
  await expect(page.getByLabel('เนื้อหา', { exact: true })).toHaveValue(
    '## ทำไมต้องมี index',
  );
});

test('should lead to a number that cannot be saved', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 667 });
  await becomeAdmin(page.request);
  await page.goto(`/admin/lessons/${await createLesson(page.request)}`);
  const position = page.getByLabel('ลำดับในหัวข้อ');
  await position.fill('สาม');
  await page.getByRole('button', { name: 'บันทึกบทเรียน' }).click();
  await expect(
    page.getByRole('heading', { name: 'แก้ 1 จุดนี้ก่อน' }),
  ).toBeFocused();

  await page.getByRole('link', { name: 'กรอกลำดับเป็นจำนวนเต็ม' }).click();

  await expect(position).toBeFocused();
  const save = page.getByRole('button', { name: 'บันทึกบทเรียน' });
  await expect
    .poll(async () => {
      const [field, button] = await Promise.all([
        position.boundingBox(),
        save.boundingBox(),
      ]);
      return field && button && field.y + field.height <= button.y;
    })
    .toBe(true);
});
