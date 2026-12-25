import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import diskStyles from 'common/components/DiskStack/components/Disk/styles.module.css';

describe('<TopicProgressItem />', async () => {
  const { default: TopicProgressItem } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the topic as a list item with its count and disks', () => {
        const { container } = render(
          <TopicProgressItem
            topic={{
              id: 'design',
              title: 'Design',
              completedCount: 2,
              activityCount: 8,
            }}
          />,
        );

        expect(screen.getByRole('listitem')).toBeDefined();
        expect(screen.getByRole('heading', { level: 3 }).textContent).toBe(
          'Design',
        );
        expect(screen.getByText('ทำแล้ว 2 จาก 8 กิจกรรม')).toBeDefined();
        const filled = [...container.querySelectorAll('g')].filter((disk) =>
          disk.classList.contains(diskStyles.filled as string),
        );
        expect(filled).toHaveLength(1);
      });
    });
  });
});
