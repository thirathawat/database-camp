import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

describe('<LessonRows />', async () => {
  const { default: LessonRows } = await import('.');

  const lesson = (id: string, title: string, position: number) => ({
    id,
    revision: 1,
    isPublished: false,
    content: {
      topicId: 'design',
      title,
      text: '',
      videoUrl: '',
      position,
      activities: [],
    },
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should number the lessons as an admin did, in that order', () => {
        render(
          <LessonRows
            lessons={[lesson('b', 'Tables', 5), lesson('a', ' ', 2)]}
          />,
          { wrapper: MemoryRouter },
        );

        expect(
          screen
            .getAllByRole('link')
            .map((link) => [link.textContent, link.getAttribute('href')]),
        ).toEqual([
          ['2. บทเรียนที่ยังไม่มีชื่อ แบบร่าง', '/admin/lessons/a'],
          ['5. Tables แบบร่าง', '/admin/lessons/b'],
        ]);
      });
    });
  });
});
