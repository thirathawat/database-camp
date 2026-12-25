import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<TopicProgressList />', async () => {
  const { default: TopicProgressList } = await import('.');

  const titles = (level: number) =>
    screen
      .queryAllByRole('heading', { level })
      .map((heading) => heading.textContent);

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show each topic in order under its title', () => {
        render(
          <TopicProgressList
            topics={[
              {
                id: 'design',
                title: 'Design',
                completedCount: 2,
                activityCount: 8,
              },
              {
                id: 'er',
                title: 'ER Model',
                completedCount: 0,
                activityCount: 3,
              },
            ]}
          />,
        );

        expect(titles(2)).toEqual(['ความคืบหน้า']);
        expect(titles(3)).toEqual(['Design', 'ER Model']);
        expect(screen.getByText('ทำแล้ว 0 จาก 3 กิจกรรม')).toBeDefined();
      });
    });
  });

  describe('no topic has an activity', () => {
    describe('display', () => {
      it('should say that there is nothing to do yet', () => {
        render(<TopicProgressList topics={[]} />);

        expect(screen.getByText('ยังไม่มีกิจกรรมให้ทำ')).toBeDefined();
        expect(screen.queryByRole('list')).toBeNull();
      });
    });
  });
});
