import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { NextStepKind } from 'modules/api/constants';
import type { Course, CourseTopic } from 'modules/api/types';

describe('<CourseOverview />', async () => {
  const { default: CourseOverview } = await import('.');

  const topic = (id: string, lessonIds: string[]): CourseTopic => ({
    id,
    title: `หัวข้อ ${id}`,
    summary: '',
    isRecommended: false,
    lessons: lessonIds.map((lessonId) => ({
      id: lessonId,
      title: `บทเรียน ${lessonId}`,
      activityCount: 1,
      completedCount: 0,
      hasVideo: false,
    })),
  });

  const renderOverview = (course: Course) =>
    render(
      <MemoryRouter>
        <CourseOverview course={course} learnerId="mint" />
      </MemoryRouter>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the next step and every topic in order', () => {
        renderOverview({
          topics: [topic('b', ['hotel']), topic('a', [])],
          nextStep: {
            kind: NextStepKind.Lesson,
            id: 'hotel',
            title: 'บทเรียน hotel',
          },
        });

        expect(
          screen.getByRole('heading', { level: 2, name: 'หัวข้อทั้งหมด' }),
        ).toBeDefined();
        expect(
          screen
            .getAllByRole('heading', { level: 3 })
            .map((heading) => heading.textContent),
        ).toEqual(['หัวข้อ b', 'หัวข้อ a']);
        expect(
          screen.getByRole('link', { name: 'บทเรียน hotel บทถัดไป' }),
        ).toBeDefined();
      });
    });
  });

  describe('course has no published lesson', () => {
    describe('display', () => {
      it.each([
        ['no topic', []],
        ['only topics without lessons', [topic('a', [])]],
      ])('should say so with %s', (_case, topics) => {
        renderOverview({ topics, nextStep: { kind: NextStepKind.Profile } });

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
          'คอร์สเรียน',
        );
        expect(screen.getByText('ยังไม่มีบทเรียน')).toBeDefined();
        expect(screen.queryByRole('link')).toBeNull();
      });
    });
  });
});
