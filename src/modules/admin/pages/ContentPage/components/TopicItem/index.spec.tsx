import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import type { ExamDocument, LessonDocument } from 'modules/admin/types';
import { ExamKind } from 'modules/api/constants';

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
  const exam = {
    id: 'design-exam',
    revision: 1,
    isPublished: false,
    content: {
      kind: ExamKind.Topic,
      topicId: 'design',
      title: 'Design exam',
      instruction: '',
      badge: { name: '' },
      questions: [],
    },
  };
  const renderItem = (lessons: LessonDocument[], exams: ExamDocument[] = []) =>
    render(<TopicItem topic={topic} lessons={lessons} exams={exams} />, {
      wrapper: MemoryRouter,
    });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should lead to where the topic and what is in it are edited', () => {
        renderItem([lesson], [exam]);

        expect(screen.getByRole('heading', { name: 'Design' })).toBeDefined();
        expect(
          screen
            .getByRole('link', { name: 'แก้ไขหัวข้อ Design' })
            .getAttribute('href'),
        ).toBe('/admin/topics/design');
        expect(
          screen.getByRole('link', { name: '1. Keys เผยแพร่แล้ว' }),
        ).toBeDefined();
        expect(
          screen.getByRole('link', { name: 'Design exam แบบร่าง' }),
        ).toBeDefined();
        expect(screen.queryByRole('paragraph')).toBeNull();
      });
    });
  });

  describe('topic has only an exam', () => {
    describe('display', () => {
      it('should show it and say nothing of lessons', () => {
        renderItem([], [exam]);

        expect(screen.getAllByRole('link')).toHaveLength(2);
        expect(screen.queryByRole('paragraph')).toBeNull();
      });
    });
  });

  describe('topic has nothing', () => {
    describe('display', () => {
      it('should say that learners do not see it', () => {
        renderItem([]);

        expect(screen.getByRole('paragraph').textContent).toBe(
          'ยังไม่มีบทเรียนและแบบทดสอบ ผู้เรียนจึงยังไม่เห็นหัวข้อนี้',
        );
      });
    });
  });
});
