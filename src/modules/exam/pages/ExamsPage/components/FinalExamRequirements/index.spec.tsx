import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ExamKind } from 'modules/api/constants';
import type { ExamSummary } from 'modules/api/types';

describe('<FinalExamRequirements />', async () => {
  const { default: FinalExamRequirements } = await import('.');

  const summary = (
    id: string,
    kind: ExamKind,
    overrides: Partial<ExamSummary> = {},
  ): ExamSummary => ({
    id,
    kind,
    title: `${id} exam`,
    questionCount: 1,
    isOpen: kind !== ExamKind.Final,
    isPassed: false,
    ...overrides,
  });
  const renderRequirements = (exams: ExamSummary[]) =>
    render(<FinalExamRequirements exams={exams} />, {
      wrapper: MemoryRouter,
    });

  describe('topic exams are missing', () => {
    describe('display', () => {
      it('should link each of them', () => {
        renderRequirements([
          summary('design', ExamKind.Topic, { isPassed: true }),
          summary('keys', ExamKind.Topic),
          summary('er', ExamKind.Topic),
          summary('placement', ExamKind.Placement),
          summary('final', ExamKind.Final),
        ]);

        expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(
          'final exam',
        );
        expect(
          screen.getByText('แบบทดสอบท้ายคอร์สเปิดเมื่อผ่านแบบทดสอบท้ายหัวข้อครบ ยังขาด')
            .tagName,
        ).toBe('P');
        expect(
          screen
            .getAllByRole('link')
            .map((link) => [link.textContent, link.getAttribute('href')]),
        ).toEqual([
          ['keys exam', '/exams/keys'],
          ['er exam', '/exams/er'],
        ]);
      });
    });
  });

  describe('there is no topic exam', () => {
    describe('display', () => {
      it('should say that there is none yet', () => {
        renderRequirements([summary('final', ExamKind.Final)]);

        expect(
          screen.getByText('ยังไม่มีแบบทดสอบท้ายหัวข้อ จึงยังทำแบบทดสอบท้ายคอร์สไม่ได้'),
        ).toBeDefined();
        expect(screen.queryByRole('link')).toBeNull();
      });
    });
  });

  describe.each([
    {
      name: 'the final exam is open',
      exams: [summary('final', ExamKind.Final, { isOpen: true })],
    },
    { name: 'there is no final exam', exams: [summary('a', ExamKind.Topic)] },
  ])('$name', ({ exams }) => {
    describe('display', () => {
      it('should show nothing', () => {
        const { container } = renderRequirements(exams);

        expect(container.textContent).toBe('');
      });
    });
  });
});
