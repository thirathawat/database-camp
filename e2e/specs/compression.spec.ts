import { expect, test } from '@playwright/test';

test('should send the scripts and styles of the site compressed', async ({
  page,
}) => {
  const encodings: Record<string, string[]> = { script: [], stylesheet: [] };
  page.on('response', (response) => {
    encodings[response.request().resourceType()]?.push(
      response.headers()['content-encoding'] ?? 'none',
    );
  });

  await page.goto('/');

  await expect(page.getByRole('link', { name: 'เริ่มเรียน' })).toBeVisible();
  for (const type of ['script', 'stylesheet']) {
    expect([...new Set(encodings[type])], type).toEqual(['gzip']);
  }
});
