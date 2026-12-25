import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import readSample from 'modules/api/testUtils/readSample';
import type { Lesson } from 'modules/api/types';

describe('<LessonContent />', async () => {
  vi.doMock('modules/course/components/CourseStepLink', () => ({
    default: () => null,
  }));

  const { default: LessonContent } = await import('.');

  const lesson = readSample('responses/lesson.json') as Lesson;

  const renderContent = (props: Partial<Lesson> = {}) =>
    render(
      <MemoryRouter>
        <LessonContent lesson={{ ...lesson, ...props }} />
      </MemoryRouter>,
    );

  const video = () => screen.queryByRole('link', { name: /วิดีโอ/ });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the text, the steps and the next activity', () => {
        renderContent();

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
          'Designing a hotel',
        );
        expect(screen.getByText('Design')).toBeDefined();
        expect(screen.getByText('hotel').tagName).toBe('STRONG');
        expect(
          within(screen.getByRole('navigation', { name: 'ขั้นตอนของบทเรียน' }))
            .getAllByRole('link')
            .map((link) => link.getAttribute('href')),
        ).toEqual([
          '/lessons/hotel',
          ...lesson.activities.map(
            ({ id }) => `/lessons/hotel/activities/${id}`,
          ),
        ]);
        expect(
          screen
            .getByRole('link', { name: 'ทำกิจกรรมที่ 3' })
            .getAttribute('href'),
        ).toBe('/lessons/hotel/activities/blanks');
      });
    });
  });

  describe('lesson has a video', () => {
    describe('display', () => {
      it('should link to it and say that it is another site', () => {
        renderContent();

        const link = screen.getByRole('link', {
          name: 'ดูวิดีโอของบทเรียน (ไปยังเว็บไซต์อื่น)',
        });
        expect(link.getAttribute('href')).toBe('https://example.com/hotel');
        expect(link.hasAttribute('target')).toBe(false);
      });
    });
  });

  describe('lesson has no video it can link to', () => {
    describe('display', () => {
      it.each([
        ['none', undefined],
        ['one that is not secure', 'http://example.com/hotel'],
      ])('should show no link with %s', (_case, videoUrl) => {
        renderContent({ videoUrl });

        expect(video()).toBeNull();
      });
    });
  });
});
