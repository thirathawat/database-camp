import { describe, expect, it } from 'vitest';
import { NextStepKind } from 'modules/api/constants';
import type { Course, NextStep } from 'modules/api/types';

describe('getNextStepLink()', async () => {
  const { default: getNextStepLink } = await import('.');

  const createCourse = (nextStep: NextStep, completedCount = 0): Course => ({
    topics: [
      {
        id: 'design',
        title: 'ออกแบบฐานข้อมูล',
        summary: '',
        isRecommended: false,
        lessons: [
          {
            id: 'other',
            title: 'บทเรียนอื่น',
            activityCount: 2,
            completedCount: 2,
            hasVideo: false,
          },
          {
            id: 'hotel',
            title: 'ออกแบบโรงแรม',
            activityCount: 2,
            completedCount,
            hasVideo: false,
          },
        ],
      },
    ],
    nextStep,
  });

  it.each([
    [
      'the placement test',
      createCourse({
        kind: NextStepKind.PlacementTest,
        id: 'placement',
        title: 'ก่อนเรียน',
      }),
      {
        label: 'ทำแบบทดสอบก่อนเรียน',
        path: '/exams/placement',
        title: 'ก่อนเรียน',
      },
    ],
    [
      'a lesson that is not started',
      createCourse({
        kind: NextStepKind.Lesson,
        id: 'hotel',
        title: 'ออกแบบโรงแรม',
      }),
      { label: 'เริ่มบทเรียน', path: '/lessons/hotel', title: 'ออกแบบโรงแรม' },
    ],
    [
      'a lesson that is started',
      createCourse(
        { kind: NextStepKind.Lesson, id: 'hotel', title: 'ออกแบบโรงแรม' },
        1,
      ),
      { label: 'เรียนต่อ', path: '/lessons/hotel', title: 'ออกแบบโรงแรม' },
    ],
    [
      'an exam',
      createCourse({ kind: NextStepKind.Exam, id: 'final', title: 'ท้ายคอร์ส' }),
      { label: 'ทำแบบทดสอบ', path: '/exams/final', title: 'ท้ายคอร์ส' },
    ],
    [
      'the profile',
      createCourse({ kind: NextStepKind.Profile }),
      { label: 'ดูโปรไฟล์', path: '/learners/mint' },
    ],
  ])('should lead to %s', (_case, course, link) => {
    expect(getNextStepLink({ course, learnerId: 'mint' })).toStrictEqual(link);
  });
});
