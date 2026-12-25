import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

describe('<LessonNextStep />', async () => {
  vi.doMock('modules/course/components/CourseStepLink', () => ({
    default: () => <p>ขั้นต่อไปของคอร์ส</p>,
  }));

  const { default: LessonNextStep } = await import('.');

  const activities = (done: boolean[]) =>
    done.map((isCompleted, index) => ({
      id: `a${index + 1}`,
      title: `กิจกรรมทดสอบ ${index + 1}`,
      isCompleted,
    }));

  const renderStep = (done: boolean[], afterActivityId?: string) =>
    render(
      <MemoryRouter>
        <LessonNextStep
          lessonId="hotel"
          activities={activities(done)}
          afterActivityId={afterActivityId}
        />
      </MemoryRouter>,
    );

  describe('an activity is left', () => {
    describe('display', () => {
      it.each([
        ['the first of the lesson', [true, false, false], undefined, 2],
        ['the next after this one', [false, true, false], 'a2', 3],
      ])('should lead to %s', (_case, done, after, number) => {
        renderStep(done, after);

        const link = screen.getByRole('link', {
          name: `ทำกิจกรรมที่ ${number}`,
        });
        expect(link.getAttribute('href')).toBe(
          `/lessons/hotel/activities/a${number}`,
        );
        expect(
          document.getElementById(link.getAttribute('aria-describedby') ?? '')
            ?.textContent,
        ).toBe(`ขั้นต่อไป: กิจกรรมทดสอบ ${number}`);
      });
    });
  });

  describe('no activity is left', () => {
    describe('display', () => {
      it.each([
        ['all are completed', [true, true], undefined],
        ['this one was the last', [false, true], 'a2'],
      ])('should follow the course when %s', (_case, done, after) => {
        renderStep(done, after);

        expect(screen.getByText('ขั้นต่อไปของคอร์ส')).toBeDefined();
        expect(screen.queryByRole('link')).toBeNull();
      });
    });
  });
});
