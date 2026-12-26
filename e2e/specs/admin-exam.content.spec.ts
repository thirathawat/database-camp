import { expect, test } from '@playwright/test';
import { becomeAdmin, createExam } from 'e2e/admin';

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
