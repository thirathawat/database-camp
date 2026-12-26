import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ExamKind } from 'modules/api/constants';

describe('<ExamRows />', async () => {
  const { default: ExamRows } = await import('.');

  const exam = (title: string, kind: string, topicId = '') => ({
    id: title,
    revision: 1,
    isPublished: false,
    content: {
      kind,
      topicId,
      title,
      instruction: '',
      badge: { name: '' },
      questions: [],
    },
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should list the exams as learners meet them, then by title', () => {
        render(
          <ExamRows
            exams={[
              exam('Quiz', 'QUIZ'),
              exam('End', ExamKind.Final),
              exam('B', ExamKind.Placement),
              exam('A', ExamKind.Placement),
            ]}
          />,
          { wrapper: MemoryRouter },
        );

        expect(
          screen
            .getAllByRole('link')
            .map((link) => [link.textContent, link.getAttribute('href')]),
        ).toEqual([
          ['A แบบร่าง', '/admin/exams/A'],
          ['B แบบร่าง', '/admin/exams/B'],
          ['End แบบร่าง', '/admin/exams/End'],
          ['Quiz แบบร่าง', '/admin/exams/Quiz'],
        ]);
      });
    });
  });

  describe('titles are in Thai', () => {
    describe('display', () => {
      it('should list them by code, as lessons are, under a name', () => {
        render(
          <ExamRows
            exams={[exam('เก่า', ExamKind.Final), exam('ขยาย', ExamKind.Final)]}
          />,
          { wrapper: MemoryRouter },
        );

        expect(
          within(screen.getByRole('list', { name: 'แบบทดสอบ' }))
            .getAllByRole('link')
            .map((link) => link.textContent),
        ).toEqual(['ขยาย แบบร่าง', 'เก่า แบบร่าง']);
      });
    });
  });

  describe('exams have the same title', () => {
    describe('display', () => {
      it('should list them in the same order each time', () => {
        const twin = (id: string) => ({ ...exam('A', ExamKind.Final), id });

        render(<ExamRows exams={[twin('b'), twin('a')]} />, {
          wrapper: MemoryRouter,
        });

        expect(
          screen.getAllByRole('link').map((link) => link.getAttribute('href')),
        ).toEqual(['/admin/exams/a', '/admin/exams/b']);
      });
    });
  });

  describe('exam has no title', () => {
    describe('display', () => {
      it('should say so', () => {
        render(
          <ExamRows exams={[{ ...exam(' ', ExamKind.Final), id: 'end' }]} />,
          { wrapper: MemoryRouter },
        );

        expect(screen.getByRole('link').textContent).toBe(
          'แบบทดสอบที่ยังไม่มีชื่อ แบบร่าง',
        );
      });
    });
  });
});
