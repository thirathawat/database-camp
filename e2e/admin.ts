import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { promisify } from 'node:util';
import { expect, type APIRequestContext } from '@playwright/test';
import type { Exam, Lesson, Question, Topic } from 'e2e/content';
import { SERVER_ENVIRONMENT } from 'e2e/environment';
import { register } from 'e2e/learner';

/** Registers an account and appoints it with the command of the server. */
export async function becomeAdmin(request: APIRequestContext): Promise<void> {
  const { email } = await register(request);
  await promisify(execFile)('./bin/databasecamp', ['admin', email], {
    env: { ...process.env, ...SERVER_ENVIRONMENT },
  });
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

export const publishLesson = (
  admin: APIRequestContext,
  lesson: Lesson,
): Promise<Document<Lesson>> => publish(admin, 'lessons', lesson);

export const publishExam = (
  admin: APIRequestContext,
  exam: Exam,
): Promise<Document<Exam>> => publish(admin, 'exams', exam);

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
