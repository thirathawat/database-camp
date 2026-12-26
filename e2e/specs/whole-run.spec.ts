import { expect, test, type Page } from '@playwright/test';
import { readActivity, readExam, topicExamIds } from 'e2e/content';
import { startAndAnswer } from 'e2e/exam';
import { answerActivity, passExam, pointsPattern, register } from 'e2e/learner';

async function takeExam(page: Page, examId: string) {
  const { questions } = readExam(examId);
  await startAndAnswer(page, questions);
  await page.getByRole('button', { name: 'ส่งแบบทดสอบ' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'ผ่านแล้ว' }),
  ).toBeVisible();
  await expect(
    page.getByText(`ตอบถูก ${questions.length} จาก ${questions.length} ข้อ`),
  ).toBeVisible();
}

test('should run from a topic exam and its badge to the final exam', async ({
  page,
}) => {
  // It goes through many pages, which takes long on a busy machine.
  test.slow();
  const [firstExamId = '', ...otherExamIds] = topicExamIds;
  const lastExamId = otherExamIds.pop() ?? '';
  const first = readExam(firstExamId);
  const last = readExam(lastExamId);
  const final = readExam('final-exam');
  const activity = readActivity('database-and-dbms', 'who-does-what');
  const points = pointsPattern(activity.points);
  const main = page.getByRole('main');
  const takeFinal = page.getByRole('link', {
    name: `ทำแบบทดสอบ ${final.title}`,
  });
  const account = await register(page.request);
  await answerActivity(page.request, activity);

  await page.goto(`/exams/${firstExamId}`);
  await takeExam(page, firstExamId);
  await page.goto(`/learners/${account.id}`);

  await expect(
    main.getByRole('listitem').filter({ hasText: first.badge.name }),
  ).toBeVisible();
  // An exam gives no points, and every place shows the same total.
  await expect(page.getByRole('banner')).toContainText(points);
  await expect(main.getByText(points)).toBeVisible();

  for (const examId of otherExamIds) {
    await passExam(page.request, examId);
  }
  await page.goto('/exams');
  await expect(
    main.getByRole('link', { name: last.title, exact: true }),
  ).toBeVisible();
  await expect(takeFinal).toBeHidden();
  await page.goto('/exams/final-exam');
  await expect(
    page.getByRole('heading', { name: 'แบบทดสอบนี้ไม่เปิดให้ทำ' }),
  ).toBeVisible();

  await passExam(page.request, lastExamId);
  await page.goto('/exams');
  await takeFinal.click();
  await takeExam(page, 'final-exam');
  await page.getByRole('link', { name: 'ดูเหรียญตราที่โปรไฟล์' }).click();

  for (const examId of [...topicExamIds, 'final-exam']) {
    await expect(
      main
        .getByRole('listitem')
        .filter({ hasText: readExam(examId).badge.name }),
    ).toBeVisible();
  }
  await expect(page.getByRole('banner')).toContainText(points);
});
