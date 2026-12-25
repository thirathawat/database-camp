import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { NextStepKind } from 'modules/api/constants';
import type { Course, NextStep } from 'modules/api/types';
import barStyles from 'common/components/ProgressBars/styles.module.css';

describe('<NextStepPanel />', async () => {
  const { default: NextStepPanel } = await import('.');

  const lesson = (id: string, completedCount: number) => ({
    id,
    title: `บทเรียน ${id}`,
    activityCount: 3,
    completedCount,
    hasVideo: false,
  });

  const createCourse = (nextStep: NextStep, completedCount = 0): Course => ({
    topics: [
      {
        id: 'empty',
        title: 'หัวข้อว่าง',
        summary: '',
        isRecommended: false,
        lessons: [],
      },
      {
        id: 'design',
        title: 'ออกแบบ',
        summary: '',
        isRecommended: false,
        lessons: [lesson('first', 0), lesson('hotel', completedCount)],
      },
    ],
    nextStep,
  });

  const renderPanel = (course: Course) =>
    render(
      <MemoryRouter>
        <NextStepPanel course={course} learnerId="mint" />
      </MemoryRouter>,
    );

  const title = () => screen.getByRole('heading', { level: 1 }).textContent;
  const hrefs = () =>
    screen.getAllByRole('link').map((link) => link.getAttribute('href'));

  const toHotel: NextStep = {
    kind: NextStepKind.Lesson,
    id: 'hotel',
    title: 'บทเรียน hotel',
  };

  describe('next step is a lesson', () => {
    describe('display', () => {
      it.each([
        [0, 'บทเรียนถัดไป', 'เริ่มบทเรียน'],
        [1, 'เรียนต่อจากที่ค้างไว้', 'เรียนต่อ'],
      ])(
        'should show the lesson with %i activities done',
        (done, eyebrow, label) => {
          const { container } = renderPanel(createCourse(toHotel, done));

          expect(title()).toBe('บทเรียน hotel');
          expect(screen.getByText(eyebrow)).toBeDefined();
          expect(screen.getByText('หัวข้อ: ออกแบบ')).toBeDefined();
          expect(screen.getByText(`ทำแล้ว ${done} จาก 3 กิจกรรม`)).toBeDefined();
          expect(
            container.getElementsByClassName(barStyles.bar as string),
          ).toHaveLength(3);
          expect(
            container.getElementsByClassName(barStyles.filled as string),
          ).toHaveLength(done);
          const button = screen.getByRole('link', { name: label });
          expect(button.getAttribute('href')).toBe('/lessons/hotel');
          expect(
            document.getElementById(
              button.getAttribute('aria-describedby') ?? '',
            )?.textContent,
          ).toBe('บทเรียน hotel');
          expect(screen.getAllByRole('link')).toHaveLength(1);
        },
      );
    });
  });

  describe('next step is the placement test', () => {
    const course = createCourse({
      kind: NextStepKind.PlacementTest,
      id: 'placement',
      title: 'ก่อนเรียน',
    });

    describe('display', () => {
      it('should offer the test, and the first lesson as a plain link', () => {
        renderPanel(course);

        expect(title()).toBe('ก่อนเรียน');
        expect(
          screen.getByText('แบบทดสอบนี้ช่วยแนะนำหัวข้อที่ควรเรียน ทำได้ครั้งเดียว'),
        ).toBeDefined();
        expect(hrefs()).toEqual(['/exams/placement', '/lessons/first']);
        expect(
          screen.getByRole('link', {
            name: 'หรือเริ่มบทเรียนแรก: บทเรียน first',
          }).className,
        ).not.toContain('nextStep');
      });
    });
  });

  describe('next step is an exam', () => {
    describe('display', () => {
      it('should offer the exam', () => {
        renderPanel(
          createCourse({
            kind: NextStepKind.Exam,
            id: 'final',
            title: 'ท้ายคอร์ส',
          }),
        );

        expect(title()).toBe('ท้ายคอร์ส');
        expect(screen.getByText('ถึงเวลาทำแบบทดสอบ')).toBeDefined();
        expect(hrefs()).toEqual(['/exams/final']);
      });
    });
  });

  describe('everything is done', () => {
    describe('display', () => {
      it('should lead to the own profile', () => {
        renderPanel(createCourse({ kind: NextStepKind.Profile }));

        expect(title()).toBe('ทำครบทุกอย่างแล้ว');
        expect(hrefs()).toEqual(['/learners/mint']);
      });
    });
  });
});
