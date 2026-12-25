import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import type { ActivityStepProps } from './types';

describe('<ActivityStep />', async () => {
  const { default: ActivityStep } = await import('.');

  const renderStep = (props: Partial<ActivityStepProps> = {}) =>
    render(
      <MemoryRouter>
        <ActivityStep
          lessonId="hotel"
          activity={{ id: 'draw', title: 'วาดแผนภาพ', isCompleted: false }}
          number={2}
          isCurrent={false}
          {...props}
        />
      </MemoryRouter>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should lead to the activity by its number and title', () => {
        renderStep();

        const link = screen.getByRole('link', {
          name: 'กิจกรรม 2 วาดแผนภาพ',
        });
        expect(link.getAttribute('href')).toBe(
          '/lessons/hotel/activities/draw',
        );
        expect(link.hasAttribute('aria-current')).toBe(false);
      });
    });
  });

  describe('activity is completed and on screen', () => {
    describe('display', () => {
      it('should say both', () => {
        renderStep({
          activity: { id: 'draw', title: 'วาดแผนภาพ', isCompleted: true },
          isCurrent: true,
        });

        const link = screen.getByRole('link', {
          name: 'ตอบถูกแล้ว กิจกรรม 2 วาดแผนภาพ',
        });
        expect(link.getAttribute('aria-current')).toBe('step');
      });
    });
  });
});
