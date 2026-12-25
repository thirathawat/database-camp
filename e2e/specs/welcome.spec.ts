import { expect, test } from '@playwright/test';
import { newLearner, pointsPattern, submitRegistration } from 'e2e/learner';

test('should let a visitor try an exercise and register from the start button', async ({
  page,
}) => {
  const learner = newLearner();
  await page.goto('/');

  const check = page.getByRole('button', { name: 'ตรวจคำตอบ' });
  await page.getByRole('radio', { name: 'first_name' }).check();
  await check.click();
  await expect(page.getByRole('status')).toHaveText(
    'ยังไม่ถูก ลองเลือกใหม่แล้วตรวจอีกครั้ง',
  );
  await page.getByRole('radio', { name: 'guest_id' }).check();
  await check.click();
  await expect(page.getByRole('status')).toHaveText('ถูกต้อง');

  await page.getByRole('link', { name: 'เริ่มเรียน' }).click();
  await submitRegistration(page, learner);

  await expect(page).toHaveURL('/course');
  await expect(
    page.getByRole('link', { name: 'ทำแบบทดสอบก่อนเรียน' }),
  ).toBeVisible();
  await expect(page.getByRole('banner')).toContainText(pointsPattern(0));
});
