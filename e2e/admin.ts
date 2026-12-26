import { randomUUID } from 'node:crypto';
import { expect, type APIRequestContext, type Page } from '@playwright/test';
import type { Activity, Exam, Lesson, Question, Topic } from 'e2e/content';
import { register } from 'e2e/learner';
import runCommand from 'e2e/runCommand';

/** Registers an account and appoints it with the command of the server. */
export async function becomeAdmin(request: APIRequestContext): Promise<void> {
  const { email } = await register(request);
  await runCommand('admin', email);
}

export interface Document<Content> {
  id: string;
  revision: number;
  isPublished: boolean;
  content: Content;
}

type Collection = 'topics' | 'lessons' | 'exams';

async function create<Content>(
  admin: APIRequestContext,
  collection: Collection,
  content: Content,
) {
  const response = await admin.post(`/api/admin/${collection}`, {
    data: { content },
  });
  await expect(response).toBeOK();
  return (await response.json()) as Document<Content>;
}

async function publish<Content>(
  admin: APIRequestContext,
  collection: 'lessons' | 'exams',
  content: Content,
) {
  const draft = await create(admin, collection, content);
  const response = await admin.put(
    `/api/admin/${collection}/${draft.id}/publication`,
    { data: { revision: draft.revision } },
  );
  await expect(response).toBeOK();
  return (await response.json()) as Document<Content>;
}

/** A topic of its own, so that no other spec reads what is put into it. */
export async function createTopic(admin: APIRequestContext): Promise<string> {
  const topic: Topic = {
    title: `หัวข้อทดสอบ ${randomUUID().slice(0, 8)}`,
    summary: '',
    position: 100,
  };
  return (await create(admin, 'topics', topic)).id;
}

/** A draft without a text and activities, in a topic of its own. */
export async function createLesson(admin: APIRequestContext): Promise<string> {
  const lesson: Lesson = {
    topicId: await createTopic(admin),
    title: `บทเรียนทดสอบ ${randomUUID().slice(0, 8)}`,
    text: '',
    videoUrl: '',
    position: 1,
    activities: [],
  };
  return (await create(admin, 'lessons', lesson)).id;
}

/** A published lesson with two activities, in a topic of its own. */
export async function createPublishedLesson(
  admin: APIRequestContext,
): Promise<string> {
  const activity = (id: string, title: string): Activity => ({
    id,
    title,
    story: '',
    prompt: 'ข้อใดถูก',
    points: 10,
    exercise: {
      kind: 'MULTIPLE_CHOICE',
      options: [
        { id: 'right', text: 'ใช่', isCorrect: true },
        { id: 'wrong', text: 'ไม่ใช่', isCorrect: false },
      ],
    },
    hints: [],
  });
  const lesson = await publishLesson(admin, {
    topicId: await createTopic(admin),
    title: `บทเรียนทดสอบ ${randomUUID().slice(0, 8)}`,
    text: 'เนื้อหา',
    videoUrl: '',
    position: 1,
    activities: [
      activity(randomUUID(), 'กิจกรรมแรก'),
      activity(randomUUID(), 'กิจกรรมที่สอง'),
    ],
  });
  return lesson.id;
}

/** A complete draft with one question, in a topic of its own. */
export async function createExam(
  admin: APIRequestContext,
): Promise<Document<Exam>> {
  return create<Exam>(admin, 'exams', {
    kind: 'TOPIC',
    topicId: await createTopic(admin),
    title: `แบบทดสอบทดสอบ ${randomUUID().slice(0, 8)}`,
    instruction: 'ตอบทุกข้อ',
    badge: { name: 'เหรียญทดสอบ' },
    questions: [
      choiceQuestion('first', {
        prompt: 'ข้อใดถูก',
        right: 'ใช่',
        wrong: 'ไม่ใช่',
      }),
    ],
  });
}

/** Saves a new title over the latest revision, as another admin would. */
export async function changeTopic(
  admin: APIRequestContext,
  topicId: string,
  title: string,
): Promise<void> {
  const path = `/api/admin/topics/${topicId}`;
  const topic = (await (await admin.get(path)).json()) as Document<Topic>;
  const response = await admin.put(path, {
    data: { revision: topic.revision, content: { ...topic.content, title } },
  });
  await expect(response).toBeOK();
}

export const publishLesson = (
  admin: APIRequestContext,
  lesson: Lesson,
): Promise<Document<Lesson>> => publish(admin, 'lessons', lesson);

export const publishExam = (
  admin: APIRequestContext,
  exam: Exam,
): Promise<Document<Exam>> => publish(admin, 'exams', exam);

/** Withdraws every exam of a kind, so that another one can take its place. */
export async function withdrawExams(
  admin: APIRequestContext,
  kind: Exam['kind'],
): Promise<void> {
  const listed = await admin.get('/api/admin/exams');
  await expect(listed).toBeOK();
  const { documents } = (await listed.json()) as {
    documents: Document<Exam>[];
  };
  for (const { id, revision, isPublished, content } of documents) {
    if (isPublished && content.kind === kind) {
      const withdrawn = await admin.delete(
        `/api/admin/exams/${id}/publication?revision=${revision}`,
      );
      await expect(withdrawn).toBeOK();
    }
  }
}

/** A question with one right option among two. */
export function choiceQuestion(
  id: string,
  { prompt, right, wrong }: { prompt: string; right: string; wrong: string },
): Question {
  return {
    id,
    topicId: '',
    story: '',
    prompt,
    exercise: {
      kind: 'MULTIPLE_CHOICE',
      options: [
        { id: 'right', text: right, isCorrect: true },
        { id: 'wrong', text: wrong, isCorrect: false },
      ],
    },
  };
}

/** Writes a question with one right option, the first, on the page of an admin. */
export async function writeChoiceQuestion(
  page: Page,
  { prompt, right, wrong }: { prompt: string; right: string; wrong: string },
): Promise<void> {
  await page.getByLabel('คำถามหรือคำสั่ง', { exact: true }).fill(prompt);
  await page.getByLabel('ชนิดของแบบฝึกหัด').selectOption('MULTIPLE_CHOICE');
  await page.getByRole('textbox', { name: 'ตัวเลือกที่ 1' }).fill(right);
  await page.getByRole('textbox', { name: 'ตัวเลือกที่ 2' }).fill(wrong);
  await page.getByRole('checkbox', { name: 'คำตอบที่ถูก' }).first().check();
}
