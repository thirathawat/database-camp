import { randomUUID } from 'node:crypto';
import { expect, type APIRequestContext, type Page } from '@playwright/test';
import { readExam, type Activity, type Exercise } from 'e2e/content';
import {
  ACCOUNT_SCHEMA,
  ATTEMPT_SCHEMA,
  EXAM_SCHEMA,
} from 'modules/api/constants';
import type { Attempt } from 'modules/api/types';
import * as v from 'valibot';

export interface Learner {
  name: string;
  email: string;
  password: string;
}

/** Each test has its own, because the specs share one database. */
export function newLearner(): Learner {
  const id = randomUUID();
  return {
    name: `ผู้เรียน ${id.slice(0, 8)}`,
    email: `e2e-${id}@example.com`,
    password: randomUUID(),
  };
}

/** A total of points as a whole number: 10 is not found in "110 แต้ม". */
export const pointsPattern = (points: number): RegExp =>
  new RegExp(`(?<!\\d)${points} แต้ม`);

/** Waits for the page with this title: pages can share labels, such as signing in and registering. */
export async function expectTitle(page: Page, name: string): Promise<void> {
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
}

/** Fills the form of the registering page and sends it. */
export async function submitRegistration(
  page: Page,
  { name, email, password }: Learner,
): Promise<void> {
  await expectTitle(page, 'สมัครสมาชิก');
  await page.getByLabel('ชื่อ', { exact: true }).fill(name);
  await page.getByLabel('อีเมล', { exact: true }).fill(email);
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'สมัครสมาชิก' }).click();
}

/**
 * Registers through the API. With `page.request` the page is signed in too.
 */
export async function register(
  request: APIRequestContext,
  learner: Learner = newLearner(),
): Promise<Learner & { id: string }> {
  const response = await request.post('/api/accounts', { data: learner });
  await expect(response).toBeOK();
  const { id } = v.parse(ACCOUNT_SCHEMA, await response.json());
  return { ...learner, id };
}

/** The answer that the API takes as right, from the authored solution. */
function rightAnswer(exercise: Exercise) {
  const { kind } = exercise;
  switch (exercise.kind) {
    case 'MULTIPLE_CHOICE':
      return {
        kind,
        optionIds: exercise.options
          .filter((option) => option.isCorrect)
          .map((option) => option.id),
      };
    case 'MATCHING':
      return { kind, pairs: exercise.pairs };
    case 'COMPLETION':
      return {
        kind,
        blanks: exercise.blanks.map(({ id, text }) => ({ id, text })),
      };
    case 'GROUPING':
      return {
        kind,
        items: exercise.groups.flatMap(({ name, items }) =>
          items.map((item) => ({ item, group: name })),
        ),
      };
    case 'FUNCTIONAL_DEPENDENCIES':
      return {
        kind,
        dependencies: exercise.dependencies.map(
          ({ determinants, dependent }) => ({
            determinants: determinants.map((term) => term.text),
            dependent: dependent.text,
          }),
        ),
      };
    case 'DIAGRAM':
      return { kind, diagram: exercise.solution };
    case 'PEER_REVIEW':
      throw new Error('a review depends on the diagram that is shown');
  }
}

export async function answerActivity(
  request: APIRequestContext,
  { id, exercise }: Activity,
): Promise<void> {
  const response = await request.post(`/api/activities/${id}/answers`, {
    data: { answer: rightAnswer(exercise) },
  });
  await expect(response).toBeOK();
  expect(await response.json()).toMatchObject({ isCorrect: true });
}

/** Sends an attempt; a question without an answer counts as wrong. */
export async function sendExam(
  request: APIRequestContext,
  examId: string,
  answers: { questionId: string; answer: ReturnType<typeof rightAnswer> }[],
): Promise<Attempt> {
  const loaded = await request.get(`/api/exams/${examId}`);
  await expect(loaded).toBeOK();
  const { revision } = v.parse(EXAM_SCHEMA, await loaded.json());
  const response = await request.put(
    `/api/exams/${examId}/attempts/${randomUUID()}`,
    { data: { revision, answers } },
  );
  await expect(response).toBeOK();
  return v.parse(ATTEMPT_SCHEMA, await response.json());
}

/** Sends an exam with every answer right. */
export async function passExam(
  request: APIRequestContext,
  examId: string,
): Promise<Attempt> {
  const answers = readExam(examId).questions.map(({ id, exercise }) => ({
    questionId: id,
    answer: rightAnswer(exercise),
  }));
  const attempt = await sendExam(request, examId, answers);
  expect(attempt).toMatchObject({ isPassed: true });
  return attempt;
}
