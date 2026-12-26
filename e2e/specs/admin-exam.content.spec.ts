import { expect, test } from '@playwright/test';
import {
  becomeAdmin,
  createExam,
  withdrawExams,
  writeChoiceQuestion,
} from 'e2e/admin';

test('should publish an exam for learners, and keep it after withdrawing', async ({
  page,
}) => {
  await becomeAdmin(page.request);
  const { id, content } = await createExam(page.request);
  await page.goto(`/admin/exams/${id}`);
  await page.getByRole('button', { name: 'เผยแพร่แบบทดสอบ' }).click();
  await expect(page.getByText('เผยแพร่แบบทดสอบแล้ว ผู้เรียนเห็นแล้ว')).toBeVisible();

  await page.goto('/exams');
  await page.getByRole('link', { name: `ทำแบบทดสอบ ${content.title}` }).click();
  await page.getByRole('button', { name: 'เริ่มทำแบบทดสอบ' }).click();
  await expect(page.getByText('ข้อใดถูก')).toBeVisible();

  await page.goto(`/admin/exams/${id}`);
  await page.getByRole('button', { name: 'เลิกเผยแพร่แบบทดสอบ' }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'เลิกเผยแพร่แบบทดสอบ' })
    .click();
  await expect(page.getByText('เลิกเผยแพร่แบบทดสอบแล้ว')).toBeVisible();
  await expect(
    page.getByText('ลบไม่ได้ เพราะแบบทดสอบนี้เคยเผยแพร่แล้ว'),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'ลบแบบทดสอบ' })).toHaveCount(0);
});

// No other spec of this project reads the final exam of the content.
test('should write a final exam and publish it in place of the other', async ({
  page,
}) => {
  await becomeAdmin(page.request);
  await page.goto('/admin/exams/new');
  await page.getByLabel('ชนิดของแบบทดสอบ').selectOption('FINAL');
  await page.getByLabel('ชื่อแบบทดสอบ').fill('แบบทดสอบท้ายคอร์สชุดใหม่');
  await page.getByRole('button', { name: 'สร้างแบบร่าง' }).click();
  await page.getByLabel('คำชี้แจง', { exact: true }).fill('ตอบทุกข้อ');
  await page.getByLabel('ชื่อเหรียญตรา').fill('จบคอร์ส');
  await page.getByRole('button', { name: 'เพิ่มคำถาม' }).click();
  await writeChoiceQuestion(page, {
    prompt: 'ข้อใดถูก',
    right: 'ใช่',
    wrong: 'ไม่ใช่',
  });
  await page.getByRole('button', { name: 'บันทึกแบบทดสอบ' }).click();
  await expect(page.getByText('บันทึกแบบทดสอบแล้ว')).toBeVisible();
  await page.getByRole('link', { name: 'กลับไปแบบทดสอบ' }).click();
  await withdrawExams(page.request, 'FINAL');

  await page.getByRole('button', { name: 'เผยแพร่แบบทดสอบ' }).click();

  await expect(page.getByText('เผยแพร่แบบทดสอบแล้ว ผู้เรียนเห็นแล้ว')).toBeVisible();
});
