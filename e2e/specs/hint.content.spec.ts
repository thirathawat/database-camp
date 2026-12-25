import { expect, test } from '@playwright/test';
import {
  becomeAdmin,
  choiceQuestion,
  createTopic,
  publishLesson,
} from 'e2e/admin';
import type { Activity } from 'e2e/content';
import { answerActivity, pointsPattern, register } from 'e2e/learner';

/** The content has no hint that costs 20, so this lesson is made for it. */
function activity(
  id: string,
  { points, hints }: Pick<Activity, 'points' | 'hints'>,
): Activity {
  const { prompt, exercise } = choiceQuestion(id, {
    prompt: 'ข้อใดถูก',
    right: 'ใช่',
    wrong: 'ไม่ใช่',
  });
  return { id, title: id, story: '', prompt, points, exercise, hints };
}

test('should say what a hint leaves, take its cost once and keep it open', async ({
  page,
  request,
}) => {
  const run = crypto.randomUUID();
  const earning = activity(`earning-${run}`, { points: 30, hints: [] });
  const hinted = activity(`hinted-${run}`, {
    points: 10,
    hints: [{ id: 'first', text: 'ข้อความของคำใบ้', cost: 20 }],
  });
  await becomeAdmin(request);
  const lesson = await publishLesson(request, {
    topicId: await createTopic(request),
    title: 'บทเรียนเรื่องคำใบ้',
    text: 'อ่านก่อน',
    videoUrl: '',
    position: 1,
    activities: [earning, hinted],
  });
  await register(page.request);
  await answerActivity(page.request, earning);
  await page.goto(`/lessons/${lesson.id}/activities/${hinted.id}`);
  const header = page.getByRole('banner');
  await expect(header).toContainText(pointsPattern(30));

  await page.getByRole('button', { name: 'เปิดคำใบ้ที่ 1' }).click();
  const dialog = page.getByRole('dialog', { name: 'เปิดคำใบ้ที่ 1' });
  await expect(dialog).toContainText('ใช้ 20 แต้ม เมื่อเปิดแล้วจะเหลือ 10 แต้ม');
  await dialog.getByRole('button', { name: 'ใช้ 20 แต้มเปิดคำใบ้' }).click();

  const hint = page.getByText('ข้อความของคำใบ้');
  await expect(hint).toBeVisible();
  await expect(header).toContainText(pointsPattern(10));
  await page.reload();
  await expect(hint).toBeVisible();
  await expect(header).toContainText(pointsPattern(10));
  await expect(page.getByRole('button', { name: 'เปิดคำใบ้ที่ 1' })).toBeHidden();
});
