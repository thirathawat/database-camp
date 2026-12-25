import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

describe('<LessonHeader />', async () => {
  const { default: LessonHeader } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should give the title, the way back and the steps', () => {
        render(
          <MemoryRouter>
            <LessonHeader
              title="เลือกคำ"
              eyebrow="ออกแบบโรงแรม"
              lessonId="hotel"
              activities={[]}
            />
          </MemoryRouter>,
        );

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
          'เลือกคำ',
        );
        expect(screen.getByText('ออกแบบโรงแรม')).toBeDefined();
        expect(
          screen
            .getByRole('link', { name: 'กลับไปคอร์สเรียน' })
            .getAttribute('href'),
        ).toBe('/course');
        expect(
          screen.getByRole('navigation', { name: 'ขั้นตอนของบทเรียน' }),
        ).toBeDefined();
      });
    });
  });
});
