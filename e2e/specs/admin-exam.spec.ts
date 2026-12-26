import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { becomeAdmin, createExam, createTopic } from 'e2e/admin';

test('should write an exam and lead to what is missing before publishing', async ({
  page,
}) => {
  await becomeAdmin(page.request);
  const topicId = await createTopic(page.request);
  const title = `Index ${randomUUID().slice(0, 8)}`;
  await page.goto('/admin');
  await page.getByRole('link', { name: 'เพิ่มแบบทดสอบ' }).click();
  await page.getByLabel('ชนิดของแบบทดสอบ').selectOption('TOPIC');
  await page.getByLabel('หัวข้อ', { exact: true }).selectOption(topicId);
  await page.getByLabel('ชื่อแบบทดสอบ').fill(title);
  await page.getByRole('button', { name: 'สร้างแบบร่าง' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);

  await page.getByLabel('คำชี้แจง', { exact: true }).fill('ตอบทุกข้อ');
  await page.getByRole('button', { name: 'เพิ่มคำถาม' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('คำถามที่ 1');
  await page.getByLabel('คำถามหรือคำสั่ง', { exact: true }).fill('ข้อใดถูก');
  await page.getByLabel('ชนิดของแบบฝึกหัด').selectOption('MULTIPLE_CHOICE');
  await page.getByRole('textbox', { name: 'ตัวเลือกที่ 1' }).fill('ใช่');
  await page.getByRole('textbox', { name: 'ตัวเลือกที่ 2' }).fill('ไม่ใช่');
  await page.getByRole('checkbox', { name: 'คำตอบที่ถูก' }).first().check();
  await page.getByRole('button', { name: 'บันทึกแบบทดสอบ' }).click();
  await expect(page.getByText('บันทึกแบบทดสอบแล้ว')).toBeVisible();

  await page.getByRole('link', { name: 'กลับไปแบบทดสอบ' }).click();
  await page.getByRole('button', { name: 'เผยแพร่แบบทดสอบ' }).click();
  await expect(
    page.getByRole('heading', { name: 'แก้ 1 จุดนี้ก่อนเผยแพร่' }),
  ).toBeFocused();
  await page.getByRole('link', { name: 'กรอกชื่อเหรียญตรา' }).click();
  await expect(page.getByLabel('ชื่อเหรียญตรา')).toBeFocused();
});

test('should delete an exam and then its topic', async ({ page }) => {
  await becomeAdmin(page.request);
  const { id, content } = await createExam(page.request);
  await page.goto(`/admin/topics/${content.topicId}`);
  await expect(page.getByText('แบบทดสอบ 1 ชุด')).toBeVisible();
  await expect(page.getByRole('button', { name: 'ลบหัวข้อ' })).toHaveCount(0);

  await page.goto(`/admin/exams/${id}`);
  await page.getByRole('button', { name: 'ลบแบบทดสอบ' }).click();
  await page.getByRole('button', { name: 'ลบแบบทดสอบนี้ถาวร' }).click();
  await expect(
    page.getByText(`ลบแบบทดสอบ “${content.title}” แล้ว`),
  ).toBeVisible();

  await page.goto(`/admin/topics/${content.topicId}`);
  await expect(page.getByRole('button', { name: 'ลบหัวข้อ' })).toBeVisible();
});
