import { expect, test } from '@playwright/test';
import {
  becomeAdmin,
  choiceQuestion,
  createTopic,
  publishExam,
} from 'e2e/admin';
import type { Exam } from 'e2e/content';
import { register } from 'e2e/learner';

test('should count nothing when the exam is edited meanwhile, and load the new questions', async ({
  page,
  request,
}) => {
  await becomeAdmin(request);
  const content: Exam = {
    kind: 'TOPIC',
    topicId: await createTopic(request),
    title: 'แบบทดสอบที่จะถูกแก้',
    instruction: 'ตอบทุกข้อ',
    badge: { name: 'เหรียญทดสอบ' },
    questions: [
      choiceQuestion('kept', {
        prompt: 'คำถามที่คงเดิม',
        right: 'ใช่',
        wrong: 'ไม่ใช่',
      }),
      choiceQuestion('edited', {
        prompt: 'คำถามก่อนแก้',
        right: 'ถูก',
        wrong: 'ผิด',
      }),
    ],
  };
  const exam = await publishExam(request, content);
  await register(page.request);
  await page.goto(`/exams/${exam.id}`);
  await page.getByRole('button', { name: 'เริ่มทำแบบทดสอบ' }).click();
  await page.getByRole('radio', { name: 'ใช่', exact: true }).check();
  await page.getByRole('button', { name: 'ข้อถัดไป' }).click();
  await page.getByRole('radio', { name: 'ถูก', exact: true }).check();
  await page.getByRole('button', { name: 'ตรวจคำตอบ' }).click();

  const [kept, edited] = content.questions;
  const changed = await request.put(`/api/admin/exams/${exam.id}`, {
    data: {
      revision: exam.revision,
      content: {
        ...content,
        questions: [kept, { ...edited, prompt: 'คำถามหลังแก้' }],
      },
    },
  });
  await expect(changed).toBeOK();
  await page.getByRole('button', { name: 'ส่งแบบทดสอบ' }).click();

  await expect(page.getByRole('alert')).toContainText(
    'คำถามเปลี่ยนไปแล้ว ยังไม่ได้นับผล',
  );
  const overview = await page.request.get('/api/exams');
  expect(await overview.json()).toMatchObject({ attempts: [] });
  await page.getByRole('button', { name: 'โหลดคำถามใหม่' }).click();
  await expect(page.getByRole('alert')).toBeHidden();
  // The answers that still fit are kept, so nothing is left to fill in.
  await expect(page.getByText('ตอบครบทุกข้อแล้ว')).toBeVisible();
  await page.getByRole('button', { name: 'กลับไปดูคำตอบ' }).click();
  await page.getByRole('button', { name: 'ข้อถัดไป' }).click();
  await expect(page.getByText('คำถามหลังแก้')).toBeVisible();
  await page.getByRole('button', { name: 'ตรวจคำตอบ' }).click();
  await page.getByRole('button', { name: 'ส่งแบบทดสอบ' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'ผ่านแล้ว' }),
  ).toBeVisible();
});
