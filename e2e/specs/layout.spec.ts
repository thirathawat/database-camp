import { expect, test, type Page } from '@playwright/test';
import {
  becomeAdmin,
  changeTopic,
  createExam,
  createLesson,
  createPublishedLesson,
  createTopic,
} from 'e2e/admin';
import { readActivity, readExam, readLesson } from 'e2e/content';
import { startAndAnswer } from 'e2e/exam';
import {
  answerActivity,
  passExam,
  register,
  sendExam,
  type Learner,
} from 'e2e/learner';
import {
  expectNoSidewaysScroll,
  findLowControls,
  moveThroughControls,
  enlargeText,
} from 'e2e/layout';
import { solve } from 'e2e/solve';

const EXAM_ID = 'relational-database-exam';
const exam = readExam(EXAM_ID);

interface Screen {
  name: string;
  /** Opens the screen; it is ready when its title or a part of it is shown. */
  open: (page: Page) => Promise<void>;
  /** Signed out, or answering an exam. */
  isWithoutNavigation?: boolean;
}

const heading = (page: Page, name: string) =>
  page.getByRole('heading', { name });

/** A failed or missing page has a title too, so the expected one is named. */
const visit = (path: string, title: string) => async (page: Page) => {
  await page.goto(path);
  await expect(
    page.getByRole('heading', { level: 1, name: title, exact: true }),
  ).toBeVisible();
};

const asLearner =
  (open: (page: Page, learner: Learner & { id: string }) => Promise<void>) =>
  async (page: Page) => {
    await open(page, await register(page.request));
  };

const activityScreen = (
  lessonId: string,
  activityId: string,
  prepare: (page: Page) => Promise<void> = async () => {},
): Screen => {
  const { title, exercise } = readActivity(lessonId, activityId);
  return {
    name: `${exercise.kind} activity ${activityId}`,
    open: asLearner(async (page) => {
      await visit(`/lessons/${lessonId}/activities/${activityId}`, title)(page);
      await prepare(page);
    }),
  };
};

const visitExam = visit(`/exams/${EXAM_ID}`, exam.title);

const SCREENS: Screen[] = [
  {
    name: 'welcome',
    open: visit('/', 'ออกแบบฐานข้อมูลเป็น ด้วยการลงมือทำ'),
    isWithoutNavigation: true,
  },
  {
    name: 'registering',
    open: visit('/register', 'สมัครสมาชิก'),
    isWithoutNavigation: true,
  },
  {
    name: 'signing in',
    open: visit('/login', 'เข้าสู่ระบบ'),
    isWithoutNavigation: true,
  },
  {
    name: 'missing page',
    open: visit('/nowhere', 'ไม่พบหน้านี้'),
    isWithoutNavigation: true,
  },
  {
    name: 'course of a new learner',
    open: asLearner(visit('/course', readExam('placement').title)),
  },
  {
    name: 'course after an activity',
    open: asLearner(async (page) => {
      const lessonId = 'database-and-dbms';
      await answerActivity(
        page.request,
        readActivity(lessonId, 'who-does-what'),
      );
      const remembered = await page.request.put('/api/me/lesson', {
        data: { lessonId },
      });
      await expect(remembered).toBeOK();
      await visit('/course', readLesson(lessonId).title)(page);
    }),
  },
  {
    name: 'lesson',
    open: asLearner(
      visit(
        '/lessons/database-and-dbms',
        readLesson('database-and-dbms').title,
      ),
    ),
  },
  activityScreen('relational-keys', 'find-the-foreign-key'),
  activityScreen('database-and-dbms', 'who-does-what'),
  activityScreen('anomalies', 'anomaly-sentences'),
  activityScreen('database-and-dbms', 'file-or-database'),
  activityScreen('dependency-basics', 'teacher-dependencies'),
  activityScreen('dependency-kinds', 'advisor-chain', async (page) => {
    await page.getByRole('button', { name: 'เพิ่ม dependency' }).click();
  }),
  activityScreen('from-requirements', 'multi-branch-hotel', async (page) => {
    const button = (name: string) =>
      page.getByRole('button', { name, exact: true });
    await button('เพิ่มตาราง').click();
    await button('เพิ่มคอลัมน์ใน ตารางที่ 1').click();
    await button('เพิ่มความสัมพันธ์').click();
  }),
  {
    name: 'peer review',
    open: asLearner(async (page) => {
      const lessonId = 'many-to-many';
      const review = readActivity(lessonId, 'review-library-design');
      await answerActivity(
        page.request,
        readActivity(lessonId, 'library-loan-table'),
      );
      await visit(
        `/lessons/${lessonId}/activities/${review.id}`,
        review.title,
      )(page);
      await expect(heading(page, 'ตรวจแผนภาพนี้')).toBeVisible();
    }),
  },
  {
    name: 'activity answered right with an open hint',
    open: asLearner(async (page) => {
      const lessonId = 'data-redundancy';
      const activity = readActivity(lessonId, 'spot-the-redundancy');
      await answerActivity(
        page.request,
        readActivity('database-and-dbms', 'who-does-what'),
      );
      await visit(
        `/lessons/${lessonId}/activities/${activity.id}`,
        activity.title,
      )(page);
      await page.getByRole('button', { name: 'เปิดคำใบ้ที่ 1' }).click();
      await page.getByRole('button', { name: 'ใช้ 5 แต้มเปิดคำใบ้' }).click();
      await solve(page, activity.exercise);
      await page.getByRole('button', { name: 'ส่งคำตอบ' }).click();
      await expect(
        page.getByText(`ถูกต้อง ได้ ${activity.points} แต้ม`),
      ).toBeVisible();
    }),
  },
  {
    name: 'result of a passed topic exam',
    open: asLearner(async (page) => {
      const { id } = await passExam(page.request, EXAM_ID);
      await visit(`/attempts/${id}`, 'ผ่านแล้ว')(page);
      await expect(
        page.getByText(`ได้เหรียญตรา ${exam.badge.name}`),
      ).toBeVisible();
    }),
  },
  {
    name: 'exams with a badge and an attempt',
    open: asLearner(async (page) => {
      await passExam(page.request, EXAM_ID);
      await visit('/exams', 'แบบทดสอบ')(page);
      await expect(heading(page, 'ที่เคยส่งแล้ว')).toBeVisible();
    }),
  },
  { name: 'start of an exam', open: asLearner(visitExam) },
  {
    name: 'exam question',
    open: asLearner(async (page) => {
      await visitExam(page);
      await page.getByRole('button', { name: 'เริ่มทำแบบทดสอบ' }).click();
      await expect(
        heading(page, `ข้อที่ 1 จาก ${exam.questions.length}`),
      ).toBeVisible();
    }),
    isWithoutNavigation: true,
  },
  {
    name: 'review of an exam',
    open: asLearner(async (page) => {
      await visitExam(page);
      await startAndAnswer(page, exam.questions, { answeredCount: 1 });
      await page.getByRole('button', { name: 'ไปหน้าตรวจคำตอบ' }).click();
      await expect(heading(page, 'ตรวจคำตอบก่อนส่ง')).toBeVisible();
    }),
    isWithoutNavigation: true,
  },
  {
    name: 'result of a failed topic exam',
    open: asLearner(async (page) => {
      const { id } = await sendExam(page.request, EXAM_ID, []);
      await visit(`/attempts/${id}`, 'ยังไม่ผ่าน')(page);
      await expect(
        page.getByRole('link', { name: 'ทบทวนบทเรียนแรกของหัวข้อ' }),
      ).toBeVisible();
    }),
  },
  {
    name: 'result of the placement test',
    open: asLearner(async (page) => {
      const { id } = await sendExam(page.request, 'placement', []);
      await visit(`/attempts/${id}`, 'ผลแบบทดสอบก่อนเรียน')(page);
      await expect(page.getByRole('link', { name: 'เริ่มบทเรียน' })).toBeVisible();
    }),
  },
  {
    name: 'leaderboard',
    open: asLearner(async (page) => {
      await visit('/leaderboard', 'อันดับ')(page);
      await expect(heading(page, 'ผู้เรียนที่แต้มมากที่สุด 20 คนแรก')).toBeVisible();
    }),
  },
  {
    name: 'own profile',
    open: asLearner(async (page, { id, name }) => {
      await passExam(page.request, EXAM_ID);
      await visit(`/learners/${id}`, name)(page);
      await expect(
        page.getByRole('button', { name: 'ออกจากระบบ' }),
      ).toBeVisible();
    }),
  },
  {
    name: 'page of admins for a learner',
    open: asLearner(visit('/admin', 'หน้านี้สำหรับผู้ดูแล')),
  },
  {
    name: 'content for an admin',
    open: async (page) => {
      await becomeAdmin(page.request);
      await visit('/admin', 'จัดการเนื้อหา')(page);
      await expect(heading(page, 'ER Model')).toBeVisible();
    },
  },
  {
    name: 'adding a topic with a mistake',
    open: async (page) => {
      await becomeAdmin(page.request);
      await visit('/admin/topics/new', 'เพิ่มหัวข้อ')(page);
      await page.getByRole('button', { name: 'สร้างหัวข้อ' }).click();
      await expect(page.getByText('กรอกชื่อหัวข้อ')).toBeVisible();
    },
  },
  {
    name: 'topic that somebody else changed',
    open: async (page) => {
      await becomeAdmin(page.request);
      const topicId = await createTopic(page.request);
      await visit(`/admin/topics/${topicId}`, 'แก้ไขหัวข้อ')(page);
      await page.getByLabel('ชื่อหัวข้อ').fill('Mine');
      await changeTopic(page.request, topicId, 'Theirs');
      await page.getByRole('button', { name: 'บันทึกหัวข้อ' }).click();
      await expect(page.getByRole('alert')).toBeVisible();
    },
  },
  {
    name: 'adding a lesson with mistakes',
    open: async (page) => {
      await becomeAdmin(page.request);
      await createTopic(page.request);
      await visit('/admin/lessons/new', 'เพิ่มบทเรียน')(page);
      await page.getByRole('button', { name: 'สร้างแบบร่าง' }).click();
      await expect(page.getByText('กรอกชื่อบทเรียน')).toBeVisible();
    },
  },
  {
    name: 'lesson with something that cannot be saved',
    open: async (page) => {
      await becomeAdmin(page.request);
      const lessonId = await createLesson(page.request);
      await page.goto(`/admin/lessons/${lessonId}`);
      await page.getByLabel('เนื้อหา', { exact: true }).fill('## Index');
      await page.getByRole('button', { name: 'ดูตัวอย่างเนื้อหา' }).click();
      await page.getByLabel('ลำดับในหัวข้อ').fill('สาม');
      await page.getByRole('button', { name: 'บันทึกบทเรียน' }).click();
      await expect(heading(page, 'แก้ 1 จุดนี้ก่อน')).toBeVisible();
    },
  },
  {
    name: 'published lesson for an admin',
    open: async (page) => {
      await becomeAdmin(page.request);
      const lessonId = await createPublishedLesson(page.request);
      await page.goto(`/admin/lessons/${lessonId}`);
      await expect(page.getByText('1. กิจกรรมแรก')).toBeVisible();
    },
  },
  {
    name: 'published activity with unsaved changes for an admin',
    open: async (page) => {
      await becomeAdmin(page.request);
      const lessonId = await createPublishedLesson(page.request);
      await page.goto(`/admin/lessons/${lessonId}`);
      await page.getByRole('link', { name: '1. กิจกรรมแรก' }).click();
      await page.getByLabel('ชื่อกิจกรรม').fill('ชื่อใหม่');
      await page.getByRole('button', { name: 'เพิ่มคำใบ้' }).click();
      await expect(page.getByText('ยังไม่ได้บันทึก')).toBeVisible();
    },
  },
  {
    name: 'activity for an admin',
    open: async (page) => {
      await becomeAdmin(page.request);
      const lessonId = await createPublishedLesson(page.request);
      await page.goto(`/admin/lessons/${lessonId}`);
      await page.getByRole('link', { name: '1. กิจกรรมแรก' }).click();
      await page.getByRole('button', { name: 'เพิ่มคำใบ้' }).click();
      await page.getByRole('button', { name: 'บันทึกบทเรียน' }).click();
      await expect(heading(page, 'แก้ 1 จุดนี้ก่อน')).toBeVisible();
    },
  },
  {
    name: 'exercise for an admin',
    open: async (page) => {
      await becomeAdmin(page.request);
      const lessonId = await createPublishedLesson(page.request);
      await page.goto(`/admin/lessons/${lessonId}`);
      await page.getByRole('link', { name: '1. กิจกรรมแรก' }).click();
      await page.getByLabel('ชนิดของแบบฝึกหัด').selectOption('GROUPING');
      await page.getByRole('button', { name: 'เปลี่ยนชนิด' }).click();
      await page.getByRole('button', { name: 'บันทึกบทเรียน' }).click();
      await expect(heading(page, 'แก้ 4 จุดนี้ก่อน')).toBeVisible();
    },
  },
  {
    name: 'diagram for an admin',
    open: async (page) => {
      await becomeAdmin(page.request);
      const lessonId = await createPublishedLesson(page.request);
      await page.goto(`/admin/lessons/${lessonId}`);
      await page.getByRole('link', { name: '1. กิจกรรมแรก' }).click();
      await page.getByLabel('ชนิดของแบบฝึกหัด').selectOption('DIAGRAM');
      await page.getByRole('button', { name: 'เปลี่ยนชนิด' }).click();
      await page.getByLabel('แสดงตารางนี้ให้ผู้เรียน').check();
      await page.getByRole('button', { name: 'เพิ่มความสัมพันธ์' }).click();
      await page.getByRole('button', { name: 'บันทึกบทเรียน' }).click();
      await expect(heading(page, 'แก้ 5 จุดนี้ก่อน')).toBeVisible();
    },
  },
  {
    name: 'adding an exam with mistakes',
    open: async (page) => {
      await becomeAdmin(page.request);
      await createTopic(page.request);
      await visit('/admin/exams/new', 'เพิ่มแบบทดสอบ')(page);
      await page.getByLabel('ชนิดของแบบทดสอบ').selectOption('TOPIC');
      await page.getByRole('button', { name: 'สร้างแบบร่าง' }).click();
      await expect(page.getByText('กรอกชื่อแบบทดสอบ')).toBeVisible();
    },
  },
  {
    name: 'exam for an admin',
    open: async (page) => {
      await becomeAdmin(page.request);
      const { id } = await createExam(page.request);
      await page.goto(`/admin/exams/${id}`);
      await expect(page.getByText('1. ข้อใดถูก')).toBeVisible();
    },
  },
  {
    name: 'question for an admin',
    open: async (page) => {
      await becomeAdmin(page.request);
      const { id } = await createExam(page.request);
      await page.goto(`/admin/exams/${id}`);
      await page.getByRole('button', { name: 'เพิ่มคำถาม' }).click();
      await page.getByRole('button', { name: 'บันทึกแบบทดสอบ' }).click();
      await page.getByRole('link', { name: 'กลับไปแบบทดสอบ' }).click();
      await page.getByRole('button', { name: 'เผยแพร่แบบทดสอบ' }).click();
      await page
        .getByRole('link', { name: /^คำถามที่ 2/ })
        .first()
        .click();
      await expect(heading(page, 'คำถามที่ 2')).toBeVisible();
      await expect(heading(page, 'แก้ 2 จุดนี้ก่อน')).toBeVisible();
    },
  },
];

test.use({ viewport: { width: 390, height: 844 } });

for (const { name, open, isWithoutNavigation } of SCREENS) {
  test(`should keep the controls tall and uncovered and fit 320px on the ${name} screen`, async ({
    page,
  }) => {
    await open(page);

    // Only a fixed bar can cover a control.
    const navigation = page.getByRole('navigation', { name: 'เมนูหลัก' });
    if (isWithoutNavigation) {
      await expect(navigation).toHaveCount(0);
    } else {
      await expect(navigation).toHaveCSS('position', 'fixed');
    }
    expect.soft(await findLowControls(page)).toEqual([]);
    const { covered, unvisited, stopCount } = await moveThroughControls(page);
    expect(stopCount).toBeGreaterThan(0);
    expect.soft(unvisited).toEqual([]);
    expect.soft(covered).toEqual([]);

    await page.setViewportSize({ width: 320, height: 640 });
    await enlargeText(page);
    await expectNoSidewaysScroll(page);
    expect.soft(await findLowControls(page)).toEqual([]);
  });
}
