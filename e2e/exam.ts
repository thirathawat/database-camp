import { expect, type Page } from '@playwright/test';
import type { Question } from 'e2e/content';
import { solve } from 'e2e/solve';

/**
 * Starts the exam on the page and answers its questions in order, moving on
 * after each. After the last question of the exam that opens the review.
 */
export async function startAndAnswer(
  page: Page,
  questions: Question[],
  {
    answeredCount = questions.length,
    answer = ({ exercise }: Question) => solve(page, exercise),
  } = {},
): Promise<void> {
  await page.getByRole('button', { name: 'เริ่มทำแบบทดสอบ' }).click();
  for (const [index, question] of questions.slice(0, answeredCount).entries()) {
    await expect(
      page.getByRole('heading', {
        name: `ข้อที่ ${index + 1} จาก ${questions.length}`,
      }),
    ).toBeVisible();
    await answer(question);
    const isLast = index === questions.length - 1;
    await page
      .getByRole('button', {
        name: isLast ? 'ตรวจคำตอบ' : 'ข้อถัดไป',
        exact: true,
      })
      .click();
  }
}

/** The URLs of the attempts the page sends from now on, added as it sends. */
export function recordSentAttempts(page: Page): string[] {
  const sent: string[] = [];
  page.on('request', (request) => {
    if (request.method() === 'PUT' && request.url().includes('/attempts/')) {
      sent.push(request.url());
    }
  });
  return sent;
}
