import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

describe('<LessonItem />', async () => {
  const { default: LessonItem } = await import('.');

  const lesson = {
    id: 'hotel',
    title: 'ออกแบบโรงแรม',
    activityCount: 2,
    completedCount: 0,
    hasVideo: false,
  };

  const renderItem = (completedCount: number, isNext = false) =>
    render(
      <MemoryRouter>
        <LessonItem
          lesson={{ ...lesson, completedCount }}
          number={3}
          isNext={isNext}
        />
      </MemoryRouter>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should lead to the lesson', () => {
        renderItem(1);

        const link = screen.getByRole('link', { name: 'ออกแบบโรงแรม' });
        expect(link.getAttribute('href')).toBe('/lessons/hotel');
        expect(screen.queryByRole('img')).toBeNull();
      });
    });
  });

  describe('lesson is finished', () => {
    describe('display', () => {
      it('should say so beside the check mark', () => {
        renderItem(2);

        expect(screen.getByRole('img', { name: 'เรียนแล้ว' })).toBeDefined();
      });
    });
  });

  describe('lesson is the next step', () => {
    describe('display', () => {
      it('should say that it is', () => {
        renderItem(0, true);

        expect(
          screen.getByRole('link', { name: 'ออกแบบโรงแรม บทถัดไป' }),
        ).toBeDefined();
      });
    });
  });
});
