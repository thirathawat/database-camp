import { expect, test, type Page } from '@playwright/test';
import { readActivity, readExam, readLesson } from 'e2e/content';
import {
  expectTitle,
  newLearner,
  register,
  submitRegistration,
  type Learner,
} from 'e2e/learner';
import { readAnswer, solve } from 'e2e/solve';

const EXAM_ID = 'relational-database-exam';
const exam = readExam(EXAM_ID);

async function signIn(page: Page, { email, password }: Learner) {
  await expectTitle(page, 'เข้าสู่ระบบ');
  await page.getByLabel('อีเมล', { exact: true }).fill(email);
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'เข้าสู่ระบบ' }).click();
}

const navigateTo = (page: Page, name: string) =>
  page
    .getByRole('navigation', { name: 'เมนูหลัก' })
    .getByRole('link', { name })
    .click();

async function signOut(page: Page) {
  await navigateTo(page, 'โปรไฟล์');
  await page.getByRole('button', { name: 'ออกจากระบบ' }).click();
  await expect(page).toHaveURL('/');
}

async function answerFirstQuestion(page: Page) {
  const [first] = exam.questions;
  if (!first) {
    throw new Error('the exam has no question');
  }
  await page.getByRole('button', { name: 'เริ่มทำแบบทดสอบ' }).click();
  await solve(page, first.exercise);
}

const questionHeading = (page: Page) =>
  page.getByRole('heading', { name: `ข้อที่ 1 จาก ${exam.questions.length}` });

/** How many exams the tab holds answers for. */
const countDrafts = (page: Page) =>
  page.evaluate(
    () =>
      Object.keys(sessionStorage).filter((key) => key.includes('exam-draft'))
        .length,
  );

test('should register, sign out and sign in again', async ({ page }) => {
  const learner = newLearner();
  await page.goto('/register');
  await submitRegistration(page, learner);
  await expect(page).toHaveURL('/course');

  await signOut(page);
  await page.getByRole('link', { name: 'เข้าสู่ระบบ' }).click();
  await signIn(page, learner);

  await expect(page).toHaveURL('/course');
  await navigateTo(page, 'โปรไฟล์');
  await expectTitle(page, learner.name);
});

test('should refuse a wrong password without saying which part is wrong', async ({
  page,
  request,
}) => {
  const learner = await register(request);
  await page.goto('/login');

  await signIn(page, { ...learner, password: 'not-the-password' });

  await expect(page.getByRole('alert')).toHaveText('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
  await expect(page.getByLabel('อีเมล', { exact: true })).toHaveValue(
    learner.email,
  );
  await expect(page.getByLabel('รหัสผ่าน', { exact: true })).toBeFocused();
  await expect(page).toHaveURL('/login');
});

test('should say that an address is taken and lead to signing in', async ({
  page,
  request,
}) => {
  const learner = await register(request);
  await page.goto('/register');

  await submitRegistration(page, {
    ...learner,
    email: learner.email.toUpperCase(),
  });

  await expect(
    page.getByLabel('อีเมล', { exact: true }),
  ).toHaveAccessibleDescription('อีเมลนี้มีบัญชีแล้ว');
  await expect(page.getByLabel('ชื่อ', { exact: true })).toHaveValue(
    learner.name,
  );
  await page.getByRole('link', { name: 'เข้าสู่ระบบด้วยอีเมลนี้' }).click();
  await signIn(page, learner);
  await expect(page).toHaveURL('/course');
});

test('should open a linked lesson after registering', async ({ page }) => {
  const { title } = readLesson('relational-keys');
  await page.goto('/lessons/relational-keys');
  await expect(page).toHaveURL(/\/login\?/);

  await page.getByRole('link', { name: 'สมัครสมาชิก' }).click();
  await submitRegistration(page, newLearner());

  await expect(page).toHaveURL('/lessons/relational-keys');
  await expectTitle(page, title);
});

test('should lead to signing in and back after signing out in another tab', async ({
  context,
  page,
}) => {
  const learner = await register(page.request);
  await page.goto('/course');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const otherTab = await context.newPage();
  await otherTab.goto('/course');
  await signOut(otherTab);

  await navigateTo(page, 'อันดับ');

  await expect(page).toHaveURL(/\/login\?/);
  await signIn(page, learner);
  await expect(page).toHaveURL('/leaderboard');
});

test('should return to the exam with its answers after the session expired', async ({
  context,
  page,
}) => {
  const learner = await register(page.request);
  await page.goto(`/exams/${EXAM_ID}`);
  await answerFirstQuestion(page);
  const chosen = await readAnswer(page);
  expect(chosen.filter(Boolean)).not.toHaveLength(0);
  await page.getByRole('button', { name: 'ไปหน้าตรวจคำตอบ' }).click();
  await context.clearCookies();

  await page.getByRole('button', { name: 'ส่งแบบทดสอบ' }).click();
  await page.getByRole('button', { name: 'ยืนยันส่ง' }).click();
  await expect(page).toHaveURL(/\/login\?/);
  await signIn(page, learner);

  await expect(page).toHaveURL(`/exams/${EXAM_ID}`);
  await page.getByRole('button', { name: 'กลับไปดูคำตอบ' }).click();
  await expect(questionHeading(page)).toBeVisible();
  await expect.poll(() => readAnswer(page)).toEqual(chosen);
});

test('should remove the exam answers when the learner signs out', async ({
  page,
  request,
}) => {
  const learner = await register(page.request);
  const another = await register(request);
  const openExam = async () => {
    await navigateTo(page, 'แบบทดสอบ');
    await page
      .getByRole('link', { name: `ทำแบบทดสอบ ${exam.title}`, exact: true })
      .click();
  };
  const signInAs = async (who: Learner) => {
    await page.getByRole('link', { name: 'เข้าสู่ระบบ' }).click();
    await signIn(page, who);
    await expect(page).toHaveURL('/course');
  };
  const start = page.getByRole('button', { name: 'เริ่มทำแบบทดสอบ' });
  await page.goto('/course');
  await openExam();
  await answerFirstQuestion(page);
  expect(await countDrafts(page)).toBe(1);
  await page.getByRole('link', { name: 'ออกจากแบบทดสอบ' }).click();

  await signOut(page);
  await signInAs(another);
  await openExam();
  await expect(start).toBeVisible();
  await signOut(page);
  await signInAs(learner);
  await openExam();

  await expect(start).toBeVisible();
  expect(await countDrafts(page)).toBe(0);
});

test('should open a linked activity after signing in', async ({
  page,
  request,
}) => {
  const learner = await register(request);
  const { title } = readActivity('relational-keys', 'sort-the-keys');
  await page.goto('/lessons/relational-keys/activities/sort-the-keys');

  await signIn(page, learner);

  await expectTitle(page, title);
});
