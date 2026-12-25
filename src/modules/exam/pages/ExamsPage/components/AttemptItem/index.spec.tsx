import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ExamKind } from 'modules/api/constants';
import type { AttemptSummary } from 'modules/api/types';

describe('<AttemptItem />', async () => {
  const { default: AttemptItem } = await import('.');

  const attempt: AttemptSummary = {
    id: 'attempt-1',
    examId: 'design-exam',
    kind: ExamKind.Topic,
    title: 'Design exam',
    submittedAt: '2026-12-25T10:00:00Z',
    correctCount: 1,
    questionCount: 2,
    isPassed: true,
  };
  const link = (overrides: Partial<AttemptSummary> = {}) => {
    render(<AttemptItem attempt={{ ...attempt, ...overrides }} />, {
      wrapper: MemoryRouter,
    });
    return screen.getByRole('link');
  };

  describe.each([
    { isPassed: true, result: 'ผ่านแล้ว' },
    { isPassed: false, result: 'ยังไม่ผ่าน' },
  ])('isPassed = $isPassed', ({ isPassed, result }) => {
    describe('display', () => {
      it('should lead to the result and say how it went', () => {
        const row = link({ isPassed });

        expect(row.getAttribute('href')).toBe('/attempts/attempt-1');
        expect(row.textContent).toContain('Design exam');
        expect(row.textContent).toContain('25 ธ.ค. 2569');
        expect(row.textContent).toContain('ตอบถูก 1 จาก 2 ข้อ');
        expect(row.textContent).toContain(result);
      });
    });
  });

  describe('attempt is of the placement test', () => {
    describe('display', () => {
      it('should say neither passed nor failed', () => {
        const row = link({ kind: ExamKind.Placement, isPassed: undefined });

        expect(row.textContent).not.toContain('ผ่าน');
        expect(row.textContent).toContain('ตอบถูก 1 จาก 2 ข้อ');
      });
    });
  });
});
