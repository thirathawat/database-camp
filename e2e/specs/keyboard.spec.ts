import { expect, test } from '@playwright/test';
import { readActivity } from 'e2e/content';
import { keyboard, tabTo } from 'e2e/hands';
import { answerActivity, register } from 'e2e/learner';
import { solve } from 'e2e/solve';

const ACTIVITIES = [
  ['multiple choice', 'relational-keys', 'find-the-foreign-key'],
  ['several choices', 'anomalies', 'safe-actions'],
  ['matching', 'database-and-dbms', 'who-does-what'],
  ['completion', 'anomalies', 'anomaly-sentences'],
  ['grouping', 'database-and-dbms', 'file-or-database'],
  ['functional dependencies', 'dependency-kinds', 'advisor-chain'],
  ['diagram', 'data-redundancy', 'split-the-course'],
] as const;

for (const [kind, lessonId, activityId] of ACTIVITIES) {
  test(`should answer a ${kind} activity with the keyboard alone`, async ({
    page,
  }) => {
    const { exercise, points } = readActivity(lessonId, activityId);
    const hand = keyboard(page);
    await register(page.request);
    await page.goto(`/lessons/${lessonId}/activities/${activityId}`);

    await solve(page, exercise, hand);
    await hand.press(page.getByRole('button', { name: 'ส่งคำตอบ' }));

    const result = page.getByText(`ถูกต้อง ได้ ${points} แต้ม`);
    await expect(result).toBeVisible();
    await expect(
      page.getByRole('status').filter({ has: result }),
    ).toBeVisible();
  });
}

test('should answer a peer review of a right diagram with the keyboard alone', async ({
  page,
  request,
}) => {
  const lessonId = 'second-and-third-normal-form';
  const drawing = readActivity(lessonId, 'clinic-3nf');
  const review = readActivity(lessonId, 'review-clinic-3nf');
  const hand = keyboard(page);
  // The specs only send this diagram as its solution, so whichever learner's
  // diagram is shown is right.
  await register(request);
  await answerActivity(request, drawing);
  await register(page.request);
  await answerActivity(page.request, drawing);
  await page.goto(`/lessons/${lessonId}/activities/${review.id}`);
  await expect(
    page.getByRole('heading', { name: 'ตรวจแผนภาพนี้' }),
  ).toBeVisible();

  await solve(page, review.exercise, hand);
  await hand.press(page.getByRole('button', { name: 'ส่งคำตอบ' }));

  await expect(page.getByText(`ถูกต้อง ได้ ${review.points} แต้ม`)).toBeVisible();
});

test('should never lose the focus while a diagram is built from nothing', async ({
  page,
}) => {
  const hand = keyboard(page);
  const list = (name: string) =>
    page.getByRole('combobox', { name, exact: true });
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true });
  await register(page.request);
  await page.goto('/lessons/from-requirements/activities/multi-branch-hotel');

  await hand.press(button('เพิ่มตาราง'));
  await expect(list('ชื่อตารางที่ 1')).toBeFocused();
  await hand.choose(list('ชื่อตารางที่ 1'), 'branch');
  await hand.press(button('เพิ่มคอลัมน์ใน branch'));
  await expect(list('branch, ชื่อคอลัมน์ที่ 1')).toBeFocused();
  await hand.press(button('เพิ่มตาราง'));
  await expect(list('ชื่อตารางที่ 2')).toBeFocused();
  await hand.choose(list('ชื่อตารางที่ 2'), 'room');
  await hand.press(button('เพิ่มความสัมพันธ์'));
  await expect(list('ความสัมพันธ์ที่ 1, ตารางแรก')).toBeFocused();
  await hand.choose(list('ความสัมพันธ์ที่ 1, ตารางแรก'), 'branch');
  await hand.choose(list('ความสัมพันธ์ที่ 1, ตารางที่สอง'), 'room');

  await hand.press(button('ลบความสัมพันธ์ที่ 1'));
  await expect(button('เพิ่มความสัมพันธ์')).toBeFocused();
  await hand.press(button('ลบคอลัมน์ที่ 1 ของ branch'));
  await expect(button('เพิ่มคอลัมน์ใน branch')).toBeFocused();
  await hand.press(button('ลบตาราง room'));
  await expect(list('ชื่อตารางที่ 1')).toBeFocused();
  await hand.press(button('ลบตาราง branch'));
  await expect(button('เพิ่มตาราง')).toBeFocused();
  await tabTo(page, button('เพิ่มความสัมพันธ์'));
});
