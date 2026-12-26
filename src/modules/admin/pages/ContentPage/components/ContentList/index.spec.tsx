import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import type { ContentListProps } from './types';

describe('<ContentList />', async () => {
  const { default: ContentList } = await import('.');

  const topic = (title: string, position: number) => ({
    id: title,
    revision: 1,
    isPublished: false,
    content: { title, summary: '', position },
  });
  const lesson = (title: string, topicId: string) => ({
    id: title,
    revision: 1,
    isPublished: false,
    content: {
      topicId,
      title,
      text: '',
      videoUrl: '',
      position: 1,
      activities: [],
    },
  });
  const renderList = (content: ContentListProps) =>
    render(<ContentList {...content} />, { wrapper: MemoryRouter });
  const texts = (role: string) =>
    screen.getAllByRole(role).map((element) => element.textContent);

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the lessons in their topics, in the order of learners', () => {
        renderList({
          topics: [topic('Keys', 2), topic('Design', 1)],
          lessons: [lesson('Tables', 'Design'), lesson('Candidates', 'Keys')],
        });

        expect(texts('heading')).toEqual(['Design', 'Keys']);
        expect(texts('link')).toEqual([
          'เพิ่มบทเรียน',
          'เพิ่มหัวข้อ',
          'แก้ไขหัวข้อ',
          '1. Tables แบบร่าง',
          'แก้ไขหัวข้อ',
          '1. Candidates แบบร่าง',
        ]);
      });

      it('should lead to adding a lesson and a topic', () => {
        renderList({ topics: [], lessons: [] });

        expect(
          screen.getAllByRole('link').map((link) => link.getAttribute('href')),
        ).toEqual(['/admin/lessons/new', '/admin/topics/new']);
      });
    });
  });

  describe('topic of a lesson is gone', () => {
    describe('display', () => {
      it('should still lead to the lesson', () => {
        renderList({
          topics: [topic('Keys', 1)],
          lessons: [lesson('Tables', 'gone')],
        });

        expect(texts('heading')).toEqual(['บทเรียนที่ยังไม่มีหัวข้อ', 'Keys']);
        expect(texts('link')).toContain('1. Tables แบบร่าง');
      });
    });
  });

  describe('there is no topic', () => {
    describe('display', () => {
      it('should say so', () => {
        renderList({ topics: [], lessons: [] });

        expect(screen.getByText('ยังไม่มีหัวข้อ')).toBeDefined();
        expect(screen.queryByRole('list')).toBeNull();
      });
    });
  });
});
