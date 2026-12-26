import { expect, test } from '@playwright/test';
import { becomeAdmin } from 'e2e/admin';
import { exams, lessons, readActivity, type Exercise } from 'e2e/content';
import { register } from 'e2e/learner';
import {
  enlargeText,
  expectDoubledText,
  expectNoSidewaysScroll,
} from 'e2e/layout';
import { solve } from 'e2e/solve';

test.use({ viewport: { width: 320, height: 640 } });

function listOptions(exercise: Exercise): string[] {
  switch (exercise.kind) {
    case 'MATCHING':
      return [...exercise.pairs.map((pair) => pair.right), ...exercise.decoys];
    case 'COMPLETION':
      return [
        ...exercise.blanks.map((blank) => blank.text),
        ...exercise.decoys,
      ];
    case 'GROUPING':
      return exercise.groups.map((group) => group.name);
    default:
      return [];
  }
}

/** The longest text of any list, and how to get to its list. */
function findLongestOption() {
  const places = [
    ...[...lessons].flatMap(([lessonId, lesson]) =>
      lesson.activities.map(({ id, exercise }) => ({
        path: `/lessons/${lessonId}/activities/${id}`,
        question: undefined,
        exercise,
      })),
    ),
    ...[...exams].flatMap(([examId, exam]) =>
      exam.questions.map(({ exercise }, index) => ({
        path: `/exams/${examId}`,
        question: index + 1,
        exercise,
      })),
    ),
  ];
  const [longest] = places
    .flatMap((place) =>
      listOptions(place.exercise).map((option) => ({ ...place, option })),
    )
    .sort((first, second) => second.option.length - first.option.length);
  if (!longest) {
    throw new Error('content/ has no list');
  }
  return longest;
}

test('should show the longest list option in full on more than one line', async ({
  page,
}) => {
  const { path, question, option } = findLongestOption();
  await register(page.request);
  await enlargeText(page);
  await page.goto(path);
  await expectDoubledText(page);
  if (question !== undefined) {
    await page.getByRole('button', { name: 'เริ่มทำแบบทดสอบ' }).click();
    for (let number = 1; number < question; number += 1) {
      await page.getByRole('button', { name: 'ข้อถัดไป' }).click();
    }
    await expect(
      page.getByRole('heading', { name: new RegExp(`^ข้อที่ ${question} จาก`) }),
    ).toBeVisible();
  }
  const list = page
    .getByRole('group', { name: 'คำตอบ', exact: true })
    .getByRole('combobox')
    .first();
  const oneLine = (await list.boundingBox())?.height ?? 0;

  await list.selectOption({ label: option });

  const size = await list.evaluate((element) => ({
    height: element.getBoundingClientRect().height,
    hiddenWidth: element.scrollWidth - element.clientWidth,
    hiddenHeight: element.scrollHeight - element.clientHeight,
    lineHeight: parseFloat(getComputedStyle(element).lineHeight),
  }));
  expect(size.height).toBeGreaterThanOrEqual(oneLine + size.lineHeight - 1);
  expect(size.hiddenWidth).toBeLessThanOrEqual(0);
  expect(size.hiddenHeight).toBeLessThanOrEqual(0);
  await expectNoSidewaysScroll(page);
});

test('should read and change a diagram with four tables', async ({ page }) => {
  const lessonId = 'second-and-third-normal-form';
  const { exercise, points } = readActivity(lessonId, 'clinic-3nf');
  await register(page.request);
  await enlargeText(page);
  await page.goto(`/lessons/${lessonId}/activities/clinic-3nf`);
  await expectDoubledText(page);

  await solve(page, exercise);

  await expectNoSidewaysScroll(page);
  const answer = page.getByRole('group', { name: 'คำตอบ', exact: true });
  const outside = await answer.locator('select, input, svg text').evaluateAll(
    (elements) =>
      elements.filter((element) => {
        const { left, right } = element.getBoundingClientRect();
        return left < 0 || right > document.documentElement.clientWidth;
      }).length,
  );
  expect(outside).toBe(0);
  // docs/design.md: the picture shrinks, with names never below 12px.
  const pictureNames = answer.locator('svg text');
  await expect(pictureNames).not.toHaveCount(0);
  const smallestName = await pictureNames.evaluateAll((names) =>
    Math.min(
      ...names.map((name) => {
        const svg = name.closest('svg') as SVGSVGElement;
        const scale =
          svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
        return parseFloat(getComputedStyle(name).fontSize) * scale;
      }),
    ),
  );
  expect(smallestName).toBeGreaterThanOrEqual(12);
  await page.getByRole('button', { name: 'ส่งคำตอบ' }).click();
  await expect(page.getByText(`ถูกต้อง ได้ ${points} แต้ม`)).toBeVisible();
});

test('should keep the five places of an admin in one row at 360px', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await becomeAdmin(page.request);
  await page.goto('/admin');
  const places = page
    .getByRole('navigation', { name: 'เมนูหลัก' })
    .getByRole('link');
  await expect(places).toHaveCount(5);

  const tops = await places.evaluateAll((links) =>
    links.map((link) => link.getBoundingClientRect().top),
  );

  expect(new Set(tops).size).toBe(1);
});
