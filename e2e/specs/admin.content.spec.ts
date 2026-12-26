import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { becomeAdmin, choiceQuestion, writeChoiceQuestion } from 'e2e/admin';
import { pointsPattern, register } from 'e2e/learner';
import { solve } from 'e2e/solve';

const QUESTION = {
  prompt: 'Index ช่วยเรื่องใด',
  right: 'ค้นหาได้เร็วขึ้น',
  wrong: 'เพิ่มแถวได้เร็วขึ้น',
};

test('should lead from an empty topic to a learner who passes its exam', async ({
  page,
  browser,
}) => {
  // Two people go through many pages, which takes long on a busy machine.
  test.slow();
  const id = randomUUID().slice(0, 8);
  const topic = `หัวข้อ ${id}`;
  const lesson = `บทเรียน ${id}`;
  const exam = `แบบทดสอบ ${id}`;
  const badge = `เหรียญ ${id}`;
  const { exercise } = choiceQuestion(id, QUESTION);
  await becomeAdmin(page.request);

  await page.goto('/admin');
  await page.getByRole('link', { name: 'เพิ่มหัวข้อ' }).click();
  await page.getByLabel('ชื่อหัวข้อ').fill(topic);
  await page.getByRole('button', { name: 'สร้างหัวข้อ' }).click();
  await expect(page.getByText(`เพิ่มหัวข้อ “${topic}” แล้ว`)).toBeVisible();

  await page.getByRole('link', { name: 'เพิ่มบทเรียน' }).click();
  await page.getByLabel('ชื่อบทเรียน').fill(lesson);
  await page.getByLabel('หัวข้อ', { exact: true }).selectOption({ label: topic });
  await page.getByRole('button', { name: 'สร้างแบบร่าง' }).click();
  await page.getByLabel('เนื้อหา', { exact: true }).fill('Index คือสารบัญ');
  await page.getByRole('button', { name: 'เพิ่มกิจกรรม' }).click();
  await page.getByLabel('ชื่อกิจกรรม').fill('ใช้ index เมื่อใด');
  await page.getByLabel('แต้ม', { exact: true }).fill('15');
  await writeChoiceQuestion(page, QUESTION);
  await page.getByRole('button', { name: 'บันทึกบทเรียน' }).click();
  await expect(page.getByText('บันทึกบทเรียนแล้ว')).toBeVisible();
  await page.getByRole('link', { name: 'กลับไปบทเรียน' }).click();
  await page.getByRole('button', { name: 'เผยแพร่บทเรียน' }).click();
  await expect(page.getByText('เผยแพร่บทเรียนแล้ว')).toBeVisible();

  await page.getByRole('link', { name: 'กลับไปจัดการเนื้อหา' }).click();
  await page.getByRole('link', { name: 'เพิ่มแบบทดสอบ' }).click();
  await page.getByLabel('ชนิดของแบบทดสอบ').selectOption('TOPIC');
  await page.getByLabel('หัวข้อ', { exact: true }).selectOption({ label: topic });
  await page.getByLabel('ชื่อแบบทดสอบ').fill(exam);
  await page.getByRole('button', { name: 'สร้างแบบร่าง' }).click();
  await page.getByLabel('คำชี้แจง', { exact: true }).fill('ตอบทุกข้อ');
  await page.getByLabel('ชื่อเหรียญตรา').fill(badge);
  await page.getByRole('button', { name: 'เพิ่มคำถาม' }).click();
  await writeChoiceQuestion(page, QUESTION);
  await page.getByRole('button', { name: 'บันทึกแบบทดสอบ' }).click();
  await expect(page.getByText('บันทึกแบบทดสอบแล้ว')).toBeVisible();
  await page.getByRole('link', { name: 'กลับไปแบบทดสอบ' }).click();
  await page.getByRole('button', { name: 'เผยแพร่แบบทดสอบ' }).click();
  await expect(page.getByText('เผยแพร่แบบทดสอบแล้ว')).toBeVisible();

  const context = await browser.newContext();
  const learnerPage = await context.newPage();
  await register(learnerPage.request);
  await learnerPage.goto('/course');
  await learnerPage.getByRole('link', { name: lesson }).click();
  await expect(learnerPage.getByText('Index คือสารบัญ')).toBeVisible();
  await learnerPage.getByRole('link', { name: 'ใช้ index เมื่อใด' }).click();
  await solve(learnerPage, exercise);
  await learnerPage.getByRole('button', { name: 'ส่งคำตอบ' }).click();
  await expect(learnerPage.getByText('ถูกต้อง ได้ 15 แต้ม')).toBeVisible();
  await expect(learnerPage.getByRole('banner')).toContainText(
    pointsPattern(15),
  );

  await learnerPage.goto('/exams');
  await learnerPage.getByRole('link', { name: `ทำแบบทดสอบ ${exam}` }).click();
  await learnerPage.getByRole('button', { name: 'เริ่มทำแบบทดสอบ' }).click();
  await solve(learnerPage, exercise);
  await learnerPage.getByRole('button', { name: 'ตรวจคำตอบ' }).click();
  await learnerPage.getByRole('button', { name: 'ส่งแบบทดสอบ' }).click();
  await expect(
    learnerPage.getByRole('heading', { level: 1, name: 'ผ่านแล้ว' }),
  ).toBeVisible();
  await learnerPage.getByRole('link', { name: 'โปรไฟล์', exact: true }).click();
  await expect(
    learnerPage.getByRole('listitem').filter({ hasText: badge }),
  ).toBeVisible();
  await context.close();
});
