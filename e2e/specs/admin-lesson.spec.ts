import { randomUUID } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';
import {
  becomeAdmin,
  createLesson,
  createPublishedLesson,
  createTopic,
  type Document,
} from 'e2e/admin';
import type { Activity, Lesson } from 'e2e/content';
import { answerActivity } from 'e2e/learner';
import { solve } from 'e2e/solve';

test('should start a lesson and write its text', async ({ page }) => {
  await becomeAdmin(page.request);
  const topicId = await createTopic(page.request);
  const title = `Index ${randomUUID().slice(0, 8)}`;
  await page.goto('/admin');
  await page.getByRole('link', { name: 'เพิ่มบทเรียน' }).click();
  await page.getByLabel('ชื่อบทเรียน').fill(title);
  await page.getByLabel('หัวข้อ', { exact: true }).selectOption(topicId);
  await page.getByRole('button', { name: 'สร้างแบบร่าง' }).click();

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
  await expect(page.getByText('แบบร่าง', { exact: true })).toBeVisible();
  await page.getByLabel('เนื้อหา', { exact: true }).fill('## ทำไมต้องมี index');
  await page.getByRole('button', { name: 'ดูตัวอย่างเนื้อหา' }).click();
  await expect(
    page.getByRole('heading', { name: 'ทำไมต้องมี index' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'บันทึกบทเรียน' }).click();
  await expect(page.getByText('บันทึกบทเรียนแล้ว')).toBeVisible();

  await page.getByRole('link', { name: 'กลับไปจัดการเนื้อหา' }).click();
  await page.getByRole('link', { name: `1. ${title}` }).click();
  await expect(page.getByLabel('เนื้อหา', { exact: true })).toHaveValue(
    '## ทำไมต้องมี index',
  );
});

for (const { name, create } of [
  { name: 'a draft', create: createLesson },
  { name: 'a published lesson', create: createPublishedLesson },
]) {
  test(`should lead to a number that cannot be saved in ${name}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 667 });
    await becomeAdmin(page.request);
    await page.goto(`/admin/lessons/${await create(page.request)}`);
    const position = page.getByLabel('ลำดับในหัวข้อ');
    await position.fill('สาม');
    await page.getByRole('button', { name: 'บันทึกบทเรียน' }).click();
    await expect(
      page.getByRole('heading', { name: 'แก้ 1 จุดนี้ก่อน' }),
    ).toBeFocused();

    await page.getByRole('link', { name: 'กรอกลำดับเป็นจำนวนเต็ม' }).click();

    await expect(position).toBeFocused();
    const save = page.getByRole('button', { name: 'บันทึกบทเรียน' });
    await expect
      .poll(async () => {
        const [field, button] = await Promise.all([
          position.boundingBox(),
          save.boundingBox(),
        ]);
        return field && button && field.y + field.height <= button.y;
      })
      .toBe(true);
  });
}

test('should withdraw a lesson, change its activities and publish it again', async ({
  page,
}) => {
  await becomeAdmin(page.request);
  await page.goto(
    `/admin/lessons/${await createPublishedLesson(page.request)}`,
  );
  await page.getByRole('button', { name: 'เลิกเผยแพร่บทเรียน' }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'เลิกเผยแพร่บทเรียน' })
    .click();
  await expect(page.getByText('เลิกเผยแพร่บทเรียนแล้ว')).toBeVisible();

  await page.getByRole('button', { name: 'เลื่อนกิจกรรมที่ 2 ขึ้น' }).click();
  await expect(
    page.getByRole('button', { name: 'เลื่อนกิจกรรมที่ 1 ลง' }),
  ).toBeFocused();
  await page.getByRole('link', { name: '1. กิจกรรมที่สอง' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await page.getByRole('button', { name: 'เพิ่มคำใบ้' }).click();
  const hint = page.getByRole('textbox', { name: 'คำใบ้ที่ 1' });
  await expect(hint).toBeFocused();
  await page.getByRole('link', { name: 'กลับไปบทเรียน' }).click();
  await page.getByRole('button', { name: 'บันทึกบทเรียน' }).click();
  await expect(page.getByText('บันทึกบทเรียนแล้ว')).toBeVisible();

  await page.getByRole('button', { name: 'เผยแพร่บทเรียน' }).click();
  const summary = page.getByRole('heading', { name: 'แก้ 1 จุดนี้ก่อนเผยแพร่' });
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport();
  await page
    .getByRole('link', { name: 'กิจกรรมที่ 1 คำใบ้ที่ 1: กรอกข้อความ' })
    .click();
  await expect(hint).toBeFocused();
  await hint.fill('อ่านอีกครั้ง');
  await page.getByRole('button', { name: 'บันทึกบทเรียน' }).click();
  await expect(page.getByText('บันทึกบทเรียนแล้ว')).toBeVisible();
  await page.getByRole('link', { name: 'กลับไปบทเรียน' }).click();
  await page.getByRole('button', { name: 'เผยแพร่บทเรียน' }).click();
  await expect(page.getByText('เผยแพร่บทเรียนแล้ว ผู้เรียนเห็นแล้ว')).toBeVisible();
});

test('should give an activity another kind of exercise that learners can answer', async ({
  page,
}) => {
  await becomeAdmin(page.request);
  const lessonId = await createPublishedLesson(page.request);
  await page.goto(`/admin/lessons/${lessonId}`);
  await page.getByRole('link', { name: '1. กิจกรรมแรก' }).click();

  await page.getByLabel('ชนิดของแบบฝึกหัด').selectOption('MATCHING');
  await page.getByRole('button', { name: 'เปลี่ยนชนิด' }).click();
  await page.getByLabel('ข้อความ').fill('แถว');
  await page.getByLabel('คำที่คู่กัน').fill('Tuple');
  await page.getByRole('button', { name: 'บันทึกบทเรียน' }).click();
  await page
    .getByRole('link', { name: 'เพิ่มตัวหลอก เพราะผู้เรียนมีคำให้เลือกแค่คำเดียว' })
    .click();
  await expect(page.getByRole('button', { name: 'เพิ่มตัวหลอก' })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.type('Relation');
  await page.getByRole('button', { name: 'บันทึกบทเรียน' }).click();
  await expect(page.getByText('บันทึกบทเรียนแล้ว')).toBeVisible();

  await page.goto(`/lessons/${lessonId}`);
  await page.getByRole('link', { name: 'กิจกรรมแรก' }).click();
  const choice = page.getByRole('combobox', { name: 'แถว' });
  await expect(choice.getByRole('option')).toContainText(['Relation', 'Tuple']);
});

const addDecoy = async (page: Page, text: string) => {
  await page.getByRole('button', { name: 'เพิ่มตัวหลอก' }).click();
  await page.keyboard.type(text);
};

for (const { kind, write } of [
  {
    kind: 'COMPLETION',
    write: async (page: Page) => {
      await page.getByLabel('ข้อความก่อนช่องว่าง').fill('แต่ละแถวเรียกว่า');
      await page.getByLabel('คำตอบ', { exact: true }).fill('Tuple');
      await addDecoy(page, 'Relation');
    },
  },
  {
    kind: 'GROUPING',
    write: async (page: Page) => {
      for (const [index, [name, item]] of (
        [
          ['ตาราง', 'Relation'],
          ['แถว', 'Tuple'],
        ] as const
      ).entries()) {
        const group = page.getByRole('group', { name: `กลุ่มที่ ${index + 1}` });
        await group.getByLabel(`ชื่อกลุ่มที่ ${index + 1}`).fill(name);
        await group.getByRole('textbox', { name: 'รายการที่ 1' }).fill(item);
      }
    },
  },
  {
    kind: 'FUNCTIONAL_DEPENDENCIES',
    write: async (page: Page) => {
      await page.getByRole('textbox', { name: 'ตัวกำหนดที่ 1' }).fill('room_id');
      await page.getByRole('textbox', { name: 'คอลัมน์ที่ถูกกำหนด' }).fill('price');
      await addDecoy(page, 'guest_id');
    },
  },
]) {
  test(`should write an exercise that learners can answer: ${kind}`, async ({
    page,
  }) => {
    await becomeAdmin(page.request);
    const lessonId = await createPublishedLesson(page.request);
    await page.goto(`/admin/lessons/${lessonId}`);
    await page.getByRole('link', { name: '1. กิจกรรมแรก' }).click();
    await page.getByLabel('ชนิดของแบบฝึกหัด').selectOption(kind);
    await page.getByRole('button', { name: 'เปลี่ยนชนิด' }).click();
    await write(page);
    await page.getByRole('button', { name: 'บันทึกบทเรียน' }).click();
    await expect(page.getByText('บันทึกบทเรียนแล้ว')).toBeVisible();

    const lesson = await page.request.get(`/api/admin/lessons/${lessonId}`);
    const { content } = (await lesson.json()) as Document<Lesson>;
    const [activity] = content.activities as [Activity];
    await page.goto(`/lessons/${lessonId}`);
    await page.getByRole('link', { name: activity.title }).click();
    await solve(page, activity.exercise);
    await page.getByRole('button', { name: 'ส่งคำตอบ' }).click();

    await expect(page.getByText('ถูกต้อง ได้ 10 แต้ม')).toBeVisible();
  });
}

test('should react only on the words of a link back and of a checkbox', async ({
  page,
}) => {
  await becomeAdmin(page.request);
  const lessonId = await createPublishedLesson(page.request);
  await page.goto(`/admin/lessons/${lessonId}`);
  await page.getByRole('link', { name: '1. กิจกรรมแรก' }).click();
  const pageWidth = page.viewportSize()?.width ?? 0;

  for (const words of [
    page.getByRole('link', { name: 'กลับไปบทเรียน' }),
    page.locator('label', { hasText: 'คำตอบที่ถูก' }).first(),
  ]) {
    await expect(words).toBeVisible();
    const box = await words.boundingBox();
    expect(box?.width).toBeLessThan(pageWidth / 2);
  }
});

test('should keep the button of an item beside its box when something is wrong with it', async ({
  page,
}) => {
  await becomeAdmin(page.request);
  const lessonId = await createPublishedLesson(page.request);
  await page.goto(`/admin/lessons/${lessonId}`);
  await page.getByRole('link', { name: '1. กิจกรรมแรก' }).click();
  await page.getByLabel('ชนิดของแบบฝึกหัด').selectOption('GROUPING');
  await page.getByRole('button', { name: 'เปลี่ยนชนิด' }).click();
  await page.getByRole('button', { name: 'บันทึกบทเรียน' }).click();
  await expect(
    page.getByRole('heading', { name: 'แก้ 4 จุดนี้ก่อน' }),
  ).toBeVisible();

  const group = page.getByRole('group', { name: 'กลุ่มที่ 1' });
  const item = await group
    .getByRole('textbox', { name: 'รายการที่ 1' })
    .boundingBox();
  const remove = await group
    .getByRole('button', { name: 'ลบรายการที่ 1' })
    .boundingBox();

  expect(Math.abs((item?.y ?? 0) - (remove?.y ?? 0))).toBeLessThan(4);
});

test('should keep what is not saved when no more of the site can be loaded', async ({
  page,
}) => {
  await becomeAdmin(page.request);
  await page.goto(`/admin/lessons/${await createLesson(page.request)}`);
  const title = page.getByLabel('ชื่อบทเรียน');
  await title.fill('ชื่อที่ยังไม่บันทึก');
  await page.route('**/assets/**', (route) => route.abort());

  await page.getByRole('button', { name: 'เพิ่มกิจกรรม' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('กิจกรรมใหม่');
  await page.getByRole('link', { name: 'กลับไปบทเรียน' }).click();

  await expect(title).toHaveValue('ชื่อที่ยังไม่บันทึก');
});

test('should add and delete an activity and then the lesson', async ({
  page,
}) => {
  await becomeAdmin(page.request);
  await page.goto(`/admin/lessons/${await createLesson(page.request)}`);
  await page.getByRole('button', { name: 'เพิ่มกิจกรรม' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('กิจกรรมใหม่');
  await page.getByLabel('ชื่อกิจกรรม').fill('หาคีย์');
  await page.getByRole('button', { name: 'บันทึกบทเรียน' }).click();
  await expect(page.getByText('บันทึกบทเรียนแล้ว')).toBeVisible();

  await page.getByRole('button', { name: 'ลบกิจกรรม' }).click();
  await page.getByRole('button', { name: 'ลบจากบทเรียน' }).click();
  await expect(page.getByText('ยังไม่มีกิจกรรม')).toBeVisible();
  await expect(page.getByText('ยังไม่ได้บันทึก')).toBeVisible();

  await page.getByRole('button', { name: 'ลบบทเรียน' }).click();
  await page.getByRole('button', { name: 'ลบบทเรียนนี้ถาวร' }).click();
  await expect(page.getByRole('heading', { name: 'จัดการเนื้อหา' })).toBeVisible();
  await expect(page.getByText(/ลบบทเรียน “.*” แล้ว/)).toBeVisible();
});

test('should let learners draw a diagram and review others by it', async ({
  page,
}) => {
  await becomeAdmin(page.request);
  const lessonId = await createPublishedLesson(page.request);
  await page.goto(`/admin/lessons/${lessonId}`);
  await page.getByRole('link', { name: '1. กิจกรรมแรก' }).click();
  await page.getByLabel('ชนิดของแบบฝึกหัด').selectOption('DIAGRAM');
  await page.getByRole('button', { name: 'เปลี่ยนชนิด' }).click();
  await page.getByLabel('ชื่อของตารางที่ 1').fill('course');
  await page.getByLabel('แสดงตารางนี้ให้ผู้เรียน').check();
  await page.getByRole('textbox', { name: 'คอลัมน์ที่ 1' }).fill('course_id');
  await page.getByLabel('แสดงให้ผู้เรียน').check();
  await page.getByRole('button', { name: 'บันทึกบทเรียน' }).click();
  await page.getByRole('link', { name: 'ให้ผู้เรียนหาอย่างน้อยหนึ่งอย่าง' }).click();
  await expect(
    page.getByRole('button', { name: 'เพิ่มตาราง', exact: true }),
  ).toBeFocused();
  await page.getByLabel('PK ของคอลัมน์ที่ 1').check();
  await page.getByLabel('แสดงให้ผู้เรียน').uncheck();

  await page.getByRole('link', { name: 'กลับไปบทเรียน' }).click();
  await page.getByRole('link', { name: '2. กิจกรรมที่สอง' }).click();
  await page.getByLabel('ชนิดของแบบฝึกหัด').selectOption('PEER_REVIEW');
  await page.getByRole('button', { name: 'เปลี่ยนชนิด' }).click();
  await page
    .getByLabel('แผนภาพที่ใช้เป็นเฉลย')
    .selectOption({ label: 'กิจกรรมที่ 1: กิจกรรมแรก' });
  await page.getByLabel('ชื่อของตารางที่ 1').fill('student');
  await page.getByRole('textbox', { name: 'คอลัมน์ที่ 1' }).fill('student_id');
  await page.getByRole('button', { name: 'บันทึกบทเรียน' }).click();
  await expect(page.getByText('บันทึกบทเรียนแล้ว')).toBeVisible();

  await page.goto(`/lessons/${lessonId}`);
  await page.getByRole('link', { name: 'กิจกรรมแรก' }).click();
  await expect(page.getByText('course', { exact: true }).first()).toBeVisible();
  await expect(
    page.getByRole('option', { name: 'course_id' }).first(),
  ).toBeAttached();
  // A review opens after the own diagram.
  const lesson = await page.request.get(`/api/admin/lessons/${lessonId}`);
  const { content } = (await lesson.json()) as Document<Lesson>;
  const [diagram] = content.activities;
  await answerActivity(page.request, diagram as Activity);
  await page.goto(`/lessons/${lessonId}`);
  await page.getByRole('link', { name: 'กิจกรรมที่สอง' }).click();
  await expect(page.getByText('student_id').first()).toBeVisible();
});

test('should unfold the sample that a problem is in', async ({ page }) => {
  await becomeAdmin(page.request);
  const lessonId = await createPublishedLesson(page.request);
  await page.goto(`/admin/lessons/${lessonId}`);
  await page.getByRole('link', { name: '2. กิจกรรมที่สอง' }).click();
  await page.getByLabel('ชนิดของแบบฝึกหัด').selectOption('PEER_REVIEW');
  await page.getByRole('button', { name: 'เปลี่ยนชนิด' }).click();
  await page.getByText('ตารางและความสัมพันธ์ของตัวอย่างที่ 1').click();
  const table = page.getByLabel('ชื่อของตารางที่ 1');
  await expect(table).toBeHidden();
  await page.getByRole('button', { name: 'บันทึกบทเรียน' }).click();

  await page
    .getByRole('link', { name: 'ตัวอย่างที่ 1 ตารางที่ 1: กรอกชื่อตาราง' })
    .click();

  await expect(table).toBeFocused();
});
