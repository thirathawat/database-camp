import { expect, test } from '@playwright/test';
import { readExam, readLesson, readActivity, topics } from 'e2e/content';
import { startAndAnswer } from 'e2e/exam';
import { register } from 'e2e/learner';
import { solve } from 'e2e/solve';

test('should lead a new account from the placement test to its first recommended lesson', async ({
  page,
}) => {
  // It goes through many pages, which takes long on a busy machine.
  test.slow();
  const placement = readExam('placement');
  // Not the first topic, so that the recommendation decides the lesson.
  const weakTopicId = 'er-model';
  const lesson = readLesson('entities-and-attributes');
  const activity = readActivity(
    'entities-and-attributes',
    lesson.activities[0]?.id ?? '',
  );
  await register(page.request);
  await page.goto('/course');

  await page.getByRole('link', { name: 'ทำแบบทดสอบก่อนเรียน' }).click();
  await startAndAnswer(page, placement.questions, {
    answer: async ({ topicId, exercise }) => {
      if (topicId !== weakTopicId) {
        await solve(page, exercise);
      } else if (exercise.kind === 'MULTIPLE_CHOICE') {
        const wrong = exercise.options.find((each) => !each.isCorrect);
        await page
          .getByRole('group', { name: 'คำตอบ', exact: true })
          .getByLabel(wrong?.text ?? '', { exact: true })
          .check();
      }
    },
  });
  await page.getByRole('button', { name: 'ส่งแบบทดสอบ' }).click();
  await page.getByRole('button', { name: 'ยืนยันส่ง' }).click();

  await expect(
    page.getByRole('heading', { name: 'หัวข้อที่แนะนำให้เน้น' }),
  ).toBeVisible();
  await expect(
    page.getByRole('listitem').filter({
      hasText: topics.get(weakTopicId)?.title,
    }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'เริ่มบทเรียน' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: lesson.title }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'ทำกิจกรรมที่ 1' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: activity.title }),
  ).toBeVisible();
});
