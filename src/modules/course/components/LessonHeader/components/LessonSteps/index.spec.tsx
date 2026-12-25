import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

describe('<LessonSteps />', async () => {
  const { default: LessonSteps } = await import('.');

  const activities = [
    { id: 'choice', title: 'เลือกคำ', isCompleted: true },
    { id: 'draw', title: 'วาดแผนภาพ', isCompleted: false },
  ];

  const renderSteps = (currentActivityId?: string) =>
    render(
      <MemoryRouter>
        <LessonSteps
          lessonId="hotel"
          activities={activities}
          currentActivityId={currentActivityId}
        />
      </MemoryRouter>,
    );

  const current = () =>
    screen
      .getAllByRole('link')
      .filter((link) => link.getAttribute('aria-current') === 'step')
      .map((link) => link.getAttribute('href'));

  describe('reading is the current step', () => {
    describe('display', () => {
      it('should list the reading and every activity', () => {
        renderSteps();

        expect(
          screen.getByRole('navigation', { name: 'ขั้นตอนของบทเรียน' }),
        ).toBeDefined();
        expect(
          screen.getAllByRole('link').map((link) => link.getAttribute('href')),
        ).toEqual([
          '/lessons/hotel',
          '/lessons/hotel/activities/choice',
          '/lessons/hotel/activities/draw',
        ]);
        expect(current()).toEqual(['/lessons/hotel']);
      });

      it('should mark only completed activities, in words too', () => {
        renderSteps();

        expect(
          screen.getByRole('link', {
            name: 'ตอบถูกแล้ว กิจกรรม 1 เลือกคำ',
          }),
        ).toBeDefined();
        expect(
          screen.getByRole('link', { name: 'กิจกรรม 2 วาดแผนภาพ' }),
        ).toBeDefined();
        expect(screen.getAllByRole('img')).toHaveLength(1);
      });
    });
  });

  describe('an activity is the current step', () => {
    describe('display', () => {
      it('should mark that activity as current', () => {
        renderSteps('draw');

        expect(current()).toEqual(['/lessons/hotel/activities/draw']);
      });
    });
  });
});
