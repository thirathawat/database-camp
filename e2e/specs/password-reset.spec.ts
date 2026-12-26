import { expect, test, type Page } from '@playwright/test';
import { expectTitle, register } from 'e2e/learner';
import runCommand from 'e2e/runCommand';

const NEW_PASSWORD = 'battery staple';

/** The path of a reset link for this account. */
async function issueResetLink(email: string): Promise<string> {
  const output = await runCommand('reset-password', email);
  const [path = ''] = output.split('\n');
  return path;
}

async function setPassword(page: Page) {
  await expectTitle(page, 'ตั้งรหัสผ่านใหม่');
  await page.getByLabel('รหัสผ่านใหม่', { exact: true }).fill(NEW_PASSWORD);
  await page.getByRole('button', { name: 'ตั้งรหัสผ่านใหม่' }).click();
}

const report = (page: Page) => page.getByRole('main').getByRole('alert');

test('should set a password with a link, which then no longer works', async ({
  context,
  page,
  request,
}) => {
  const learner = await register(request);
  const link = await issueResetLink(learner.email);
  await page.goto('/');

  await page.goto(link);
  await setPassword(page);

  await expect(page).toHaveURL('/course');
  await page.goBack();
  await expect(page).toHaveURL('/course');
  const signIn = (password: string) =>
    request.post('/api/session', {
      data: { email: learner.email, password },
    });
  expect((await signIn(learner.password)).status()).toBe(401);
  await expect(await signIn(NEW_PASSWORD)).toBeOK();

  await context.clearCookies();
  await page.goto(link);
  await setPassword(page);
  await expect(report(page)).toContainText('ลิงก์นี้ใช้ไม่ได้');
  await expect(report(page)).toBeFocused();
  await page.getByRole('main').getByRole('link', { name: 'เข้าสู่ระบบ' }).click();
  await expectTitle(page, 'เข้าสู่ระบบ');
});

test('should replace the account of somebody else who is signed in', async ({
  page,
  request,
}) => {
  const learner = await register(request);
  await register(page.request);

  await page.goto(await issueResetLink(learner.email));
  await setPassword(page);

  await expect(page).toHaveURL('/course');
  await page
    .getByRole('navigation', { name: 'เมนูหลัก' })
    .getByRole('link', { name: 'โปรไฟล์' })
    .click();
  await expectTitle(page, learner.name);
});

test('should take a newer link that is opened in the same tab', async ({
  page,
  request,
}) => {
  const learner = await register(request);
  const replaced = await issueResetLink(learner.email);
  const newest = await issueResetLink(learner.email);
  await page.goto(replaced);
  await setPassword(page);
  await expect(report(page)).toContainText('ลิงก์นี้ใช้ไม่ได้');

  await page.goto(newest);
  await expect(report(page)).toHaveCount(0);
  await setPassword(page);

  await expect(page).toHaveURL('/course');
});

test('should sign out somebody signed in after a reply that cannot be read', async ({
  page,
  request,
}) => {
  const learner = await register(request);
  await register(page.request);
  // The server takes the password and sets the cookie, and the body is lost.
  await page.route('**/api/password-resets', async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, body: '' });
  });
  await page.goto(await issueResetLink(learner.email));
  await setPassword(page);
  await expect(report(page)).toContainText('ยังไม่รู้ว่า');
  const account = await page.request.get('/api/me');
  expect(await account.json()).toMatchObject({ email: learner.email });

  await page.getByRole('button', { name: 'ออกจากระบบ' }).click();

  const signIn = page.getByRole('main').getByRole('link', { name: 'เข้าสู่ระบบ' });
  await expect(signIn).toBeFocused();
  await expect(report(page)).toContainText('ยังไม่รู้ว่า');
  await expect(page.getByLabel('รหัสผ่านใหม่', { exact: true })).toHaveValue(
    NEW_PASSWORD,
  );
  expect((await page.request.get('/api/me')).status()).toBe(401);
  await signIn.click();
  await expectTitle(page, 'เข้าสู่ระบบ');
});
