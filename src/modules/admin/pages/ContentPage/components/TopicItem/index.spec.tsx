import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import type { LessonDocument } from 'modules/admin/types';

describe('<TopicItem />', async () => {
  const { default: TopicItem } = await import('.');

  const topic = {
    id: 'design',
    revision: 1,
    isPublished: false,
    content: { title: 'Design', summary: '', position: 1 },
  };
  const lesson = {
    id: 'keys',
    revision: 1,
    isPublished: true,
    content: {
      topicId: 'design',
      title: 'Keys',
      text: '',
      videoUrl: '',
      position: 1,
      activities: [],
    },
  };
  const renderItem = (lessons: LessonDocument[]) =>
    render(<TopicItem topic={topic} lessons={lessons} />, {
      wrapper: MemoryRouter,
    });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should lead to where the topic and its lessons are edited', () => {
        renderItem([lesson]);

        expect(screen.getByRole('heading', { name: 'Design' })).toBeDefined();
        expect(
          screen
            .getByRole('link', { name: 'แก้ไขหัวข้อ Design' })
            .getAttribute('href'),
        ).toBe('/admin/topics/design');
        expect(
          screen.getByRole('link', { name: '1. Keys เผยแพร่แล้ว' }),
        ).toBeDefined();
      });
    });
  });

  describe('topic has no lesson', () => {
    describe('display', () => {
      it('should say that learners do not see it', () => {
        renderItem([]);

        expect(screen.getByRole('paragraph').textContent).toBe('ยังไม่มีบทเรียน');
      });
    });
  });
});
