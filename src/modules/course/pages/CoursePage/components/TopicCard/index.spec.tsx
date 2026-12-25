import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import type { CourseTopic } from 'modules/api/types';
import diskStyles from 'common/components/DiskStack/components/Disk/styles.module.css';

describe('<TopicCard />', async () => {
  const { default: TopicCard } = await import('.');

  const lesson = (id: string, completedCount: number) => ({
    id,
    title: `บทเรียน ${id}`,
    activityCount: 2,
    completedCount,
    hasVideo: false,
  });
  const topic: CourseTopic = {
    id: 'design',
    title: 'ออกแบบ',
    summary: 'จากความต้องการสู่ตาราง',
    isRecommended: false,
    lessons: [lesson('a', 2), lesson('b', 1), lesson('c', 0)],
  };

  const renderCard = (props: Partial<CourseTopic> = {}) =>
    render(
      <MemoryRouter>
        <TopicCard topic={{ ...topic, ...props }} nextLessonId="b" />
      </MemoryRouter>,
    );

  const hrefs = () =>
    screen.queryAllByRole('link').map((link) => link.getAttribute('href'));

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the topic, its count in words and its lessons', () => {
        renderCard();

        expect(screen.getByRole('region', { name: 'ออกแบบ' })).toBeDefined();
        expect(screen.getByText('จากความต้องการสู่ตาราง')).toBeDefined();
        expect(screen.getByText('เรียนแล้ว 1 จาก 3 บทเรียน')).toBeDefined();
        expect(hrefs()).toEqual(['/lessons/a', '/lessons/b', '/lessons/c']);
        expect(
          screen.getByRole('link', { name: 'บทเรียน b บทถัดไป' }),
        ).toBeDefined();
        expect(screen.queryByText('แนะนำ')).toBeNull();
      });
    });
  });

  describe('lessons are partly finished', () => {
    describe('display', () => {
      it('should number the others and fill the disks they earn', () => {
        const { container } = renderCard({
          lessons: [lesson('a', 2), lesson('b', 2), lesson('c', 0)],
        });

        expect(
          screen
            .getAllByRole('listitem')
            .map((item) => item.textContent?.trim()),
        ).toEqual(['บทเรียน a', 'บทเรียน b บทถัดไป', '3 บทเรียน c']);
        expect(
          container.getElementsByClassName(diskStyles.filled as string),
        ).toHaveLength(2);
      });
    });
  });

  describe('topic is recommended and has an exam', () => {
    describe('display', () => {
      it('should say so and lead to the exam after the lessons', () => {
        renderCard({
          isRecommended: true,
          exam: { id: 'design-exam', isPassed: false },
        });

        expect(screen.getByText('แนะนำ')).toBeDefined();
        expect(
          screen
            .getByRole('link', {
              name: 'แบบทดสอบท้ายหัวข้อ ออกแบบ ยังไม่ผ่าน',
            })
            .getAttribute('href'),
        ).toBe('/exams/design-exam');
        expect(hrefs().at(-1)).toBe('/exams/design-exam');
      });
    });
  });

  describe('topic has no lesson', () => {
    describe('display', () => {
      it('should say that there is none', () => {
        renderCard({ lessons: [] });

        expect(screen.getByText('ยังไม่มีบทเรียน')).toBeDefined();
        expect(screen.queryByRole('list')).toBeNull();
      });
    });
  });
});
