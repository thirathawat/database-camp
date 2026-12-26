import { expect, test } from '@playwright/test';
import { readExam } from 'e2e/content';
import { recordSentAttempts, startAndAnswer } from 'e2e/exam';
import { register, sendExam } from 'e2e/learner';
import { readAnswer, solve } from 'e2e/solve';

const EXAM_ID = 'relational-database-exam';
const exam = readExam(EXAM_ID);
const count = exam.questions.length;
const placement = readExam('placement');

test('should bring back five answers and the current question after a reload', async ({
  page,
}) => {
  const question = (number: number) =>
    page.getByRole('heading', { name: `ข้อที่ ${number} จาก ${count}` });
  const given: (string | boolean)[][] = [];
  await register(page.request);
  await page.goto(`/exams/${EXAM_ID}`);
  await startAndAnswer(page, exam.questions, {
    answeredCount: 5,
    answer: async ({ exercise }) => {
      await solve(page, exercise);
      const filled = await readAnswer(page);
      expect(filled.filter(Boolean)).not.toHaveLength(0);
      given.push(filled);
    },
  });
  await expect(question(6)).toBeVisible();

  await page.reload();

  await expect(question(6)).toBeVisible();
  for (const number of [5, 4, 3, 2, 1]) {
    await page.getByRole('button', { name: 'ข้อก่อนหน้า' }).click();
    await expect(question(number)).toBeVisible();
    await expect.poll(() => readAnswer(page)).toEqual(given[number - 1]);
  }
  await page.getByRole('button', { name: 'ไปหน้าตรวจคำตอบ' }).click();
  await expect(page.getByRole('link', { name: /^ข้อที่ \d+:/ })).toHaveText(
    'ข้อที่ 6: ยังไม่ได้ตอบ',
  );
});

test('should open the saved result when the same attempt is sent again after a lost reply', async ({
  page,
}) => {
  const sent = recordSentAttempts(page);
  await register(page.request);
  await page.goto(`/exams/${EXAM_ID}`);
  await startAndAnswer(page, exam.questions);
  // The server saves the attempt, and the reply never arrives.
  await page.route(
    '**/attempts/*',
    async (route) => {
      await expect(await route.fetch()).toBeOK();
      await route.abort('connectionreset');
    },
    { times: 1 },
  );

  await page.getByRole('button', { name: 'ส่งแบบทดสอบ' }).click();
  await expect(page.getByRole('alert')).toContainText('ยังไม่ทราบผล');
  await page.getByRole('button', { name: 'ลองอีกครั้ง' }).click();

  await expect(
    page.getByRole('heading', { level: 1, name: 'ผ่านแล้ว' }),
  ).toBeVisible();
  expect(sent).toHaveLength(2);
  expect(sent[1]).toBe(sent[0]);
  await page
    .getByRole('navigation', { name: 'เมนูหลัก' })
    .getByRole('link', { name: 'แบบทดสอบ' })
    .click();
  await expect(
    page.getByRole('link', {
      name: new RegExp(`${exam.title}.*ตอบถูก ${count} จาก ${count} ข้อ`),
    }),
  ).toHaveCount(1);
});

// WebKit drops the scroll of `focus()` when the page changes in the same step.
test('should keep the number of each next question on screen', async ({
  page,
}) => {
  const total = placement.questions.length;
  const heading = (number: number) =>
    page.getByRole('heading', { name: `ข้อที่ ${number} จาก ${total}` });
  await register(page.request);
  await page.goto('/exams/placement');
  await page.getByRole('button', { name: 'เริ่มทำแบบทดสอบ' }).click();
  await expect(heading(1)).toBeFocused();

  for (let number = 2; number <= total; number += 1) {
    await page.evaluate(() =>
      window.scrollTo(0, document.documentElement.scrollHeight),
    );
    await page.getByRole('button', { name: 'ข้อถัดไป', exact: true }).click();

    await expect(heading(number)).toBeFocused();
    await expect(heading(number)).toBeInViewport({ ratio: 1 });
  }
});

test('should show the result without freezing when every answer of the placement test is wrong', async ({
  page,
}) => {
  await register(page.request);
  const { id } = await sendExam(page.request, 'placement', []);

  await page.goto(`/attempts/${id}`);

  await expect(
    page.getByRole('heading', { name: `ข้อที่ ${placement.questions.length}` }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'เริ่มบทเรียน' })).toBeVisible();
});
