import { expect, test, type Page } from '@playwright/test';
import {
  becomeAdmin,
  createTopic,
  publishExam,
  withdrawExams,
  writeChoiceQuestion,
} from 'e2e/admin';
import type { Exam } from 'e2e/content';
import { recordSentAttempts } from 'e2e/exam';
import { register } from 'e2e/learner';

/**
 * The placement test of the content has only multiple choice, which cannot be
 * half answered or name a table twice. This one replaces it, after every spec
 * that reads the real one has run.
 */
const PLACEMENT: Exam = {
  kind: 'PLACEMENT',
  topicId: '',
  title: 'แบบทดสอบก่อนเรียนสำหรับตรวจคำตอบ',
  instruction: 'ตอบทุกข้อ',
  badge: { name: '' },
  questions: [
    {
      id: 'pairs',
      topicId: 'relational-database',
      story: '',
      prompt: 'จับคู่',
      exercise: {
        kind: 'MATCHING',
        pairs: [
          { left: 'Relation', right: 'Table' },
          { left: 'Tuple', right: 'Row' },
        ],
        decoys: [],
      },
    },
    {
      id: 'tables',
      topicId: 'relational-database',
      story: '',
      prompt: 'ออกแบบตาราง',
      exercise: {
        kind: 'DIAGRAM',
        solution: {
          tables: ['guest', 'room'].map((name) => ({
            name,
            columns: [
              { name: `${name}_id`, isPrimaryKey: true, isForeignKey: false },
            ],
          })),
          relationships: [],
        },
        given: { tables: [], relationships: [] },
        decoyTables: [],
        decoyColumns: [],
        showsGaps: false,
      },
    },
  ],
};

// The tests share the published placement test.
test.describe.configure({ mode: 'default' });

let examId: string;

test.beforeAll(async ({ playwright, baseURL }) => {
  const admin = await playwright.request.newContext({ baseURL });
  await becomeAdmin(admin);
  await withdrawExams(admin, 'PLACEMENT');
  examId = (await publishExam(admin, PLACEMENT)).id;
  await admin.dispose();
});

async function start(page: Page) {
  await register(page.request);
  await page.goto(`/exams/${examId}`);
  await page.getByRole('button', { name: 'เริ่มทำแบบทดสอบ' }).click();
}

test('should name a half answered question and say the test is taken once', async ({
  page,
}) => {
  await start(page);
  await page
    .getByRole('combobox', { name: 'Relation', exact: true })
    .selectOption({ label: 'Table' });
  await page.getByRole('button', { name: 'ไปหน้าตรวจคำตอบ' }).click();

  await page.getByRole('button', { name: 'ส่งแบบทดสอบ' }).click();

  const dialog = page.getByRole('dialog', { name: 'ส่งแบบทดสอบเลยไหม' });
  await expect(dialog).toContainText('แบบทดสอบก่อนเรียนทำได้ครั้งเดียว');
  await expect(dialog).toContainText('ยังตอบไม่ครบ 2 ข้อ');
  await dialog.getByRole('button', { name: 'ปิด' }).click();
  await expect(
    page.getByRole('link', { name: 'ข้อที่ 1: ตอบไม่ครบ' }),
  ).toBeVisible();
});

test('should ask to correct a table chosen twice and send nothing', async ({
  page,
}) => {
  const sent = recordSentAttempts(page);
  await start(page);
  await page.getByRole('button', { name: 'ข้อถัดไป' }).click();
  for (const position of [1, 2]) {
    await page.getByRole('button', { name: 'เพิ่มตาราง' }).click();
    await page
      .getByRole('combobox', { name: `ชื่อตารางที่ ${position}` })
      .selectOption({ label: 'guest' });
  }
  await page.getByRole('button', { name: 'ตรวจคำตอบ' }).click();

  await page.getByRole('button', { name: 'ส่งแบบทดสอบ' }).click();

  await expect(page.getByRole('alert')).toHaveText('ยังส่งไม่ได้ แก้คำตอบข้อที่ 2 ก่อน');
  await expect(
    page.getByRole('link', {
      name: 'ข้อที่ 2: ต้องแก้ไข มีตาราง guest ซ้ำ',
    }),
  ).toBeFocused();
  await expect(page.getByRole('dialog')).toBeHidden();
  expect(sent).toEqual([]);
});

// The last one, because the exam it publishes takes the place of the other.
test('should let an admin write another placement test in its place', async ({
  page,
}) => {
  await becomeAdmin(page.request);
  const topicId = await createTopic(page.request);
  await page.goto('/admin/exams/new');
  await page.getByLabel('ชนิดของแบบทดสอบ').selectOption('PLACEMENT');
  await page.getByLabel('ชื่อแบบทดสอบ').fill('แบบทดสอบก่อนเรียนชุดใหม่');
  await page.getByRole('button', { name: 'สร้างแบบร่าง' }).click();
  await page.getByLabel('คำชี้แจง', { exact: true }).fill('ตอบทุกข้อ');
  await page.getByRole('button', { name: 'เพิ่มคำถาม' }).click();
  await page.getByLabel('หัวข้อ', { exact: true }).selectOption(topicId);
  await writeChoiceQuestion(page, {
    prompt: 'ข้อใดถูก',
    right: 'ใช่',
    wrong: 'ไม่ใช่',
  });
  await page.getByRole('button', { name: 'บันทึกแบบทดสอบ' }).click();
  await expect(page.getByText('บันทึกแบบทดสอบแล้ว')).toBeVisible();
  await page.getByRole('link', { name: 'กลับไปแบบทดสอบ' }).click();
  await page.getByRole('button', { name: 'เผยแพร่แบบทดสอบ' }).click();
  await expect(page.getByText('มีแบบทดสอบชนิดเดียวกันเผยแพร่อยู่แล้ว')).toBeVisible();

  await withdrawExams(page.request, 'PLACEMENT');
  await page.getByRole('button', { name: 'เผยแพร่แบบทดสอบ' }).click();

  await expect(page.getByText('เผยแพร่แบบทดสอบแล้ว ผู้เรียนเห็นแล้ว')).toBeVisible();
});
