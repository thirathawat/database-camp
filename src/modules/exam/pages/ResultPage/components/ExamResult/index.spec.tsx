import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { ExamKind, SessionStatus } from 'modules/api/constants';
import SessionContext from 'modules/api/contexts/SessionContext';
import type { Attempt } from 'modules/api/types';

describe('<ExamResult />', async () => {
  vi.doMock('modules/exam/pages/ResultPage/components/CourseNextStep', () => ({
    default: () => <p>ขั้นต่อไปของคอร์ส</p>,
  }));

  const { default: ExamResult } = await import('.');

  const attempt = (isPassed: boolean): Attempt => ({
    id: 'attempt-1',
    examId: 'design-exam',
    kind: ExamKind.Topic,
    title: 'Design exam',
    submittedAt: '2026-12-25T05:00:00Z',
    correctCount: 1,
    questionCount: 2,
    badgeName: 'Designer',
    isPassed,
    questions: [
      { id: 'a', story: '', prompt: 'First.', isCorrect: true },
      { id: 'b', story: '', prompt: 'Second.', isCorrect: false },
    ],
    recommendedTopics: [],
  });
  const renderResult = (isPassed: boolean) =>
    render(
      <SessionContext
        value={{ status: SessionStatus.SignedOut, wasDeliberate: false }}
      >
        <MemoryRouter>
          <ExamResult attempt={attempt(isPassed)} />
        </MemoryRouter>
      </SessionContext>,
    );
  const title = () => screen.getByRole('heading', { level: 1 }).textContent;
  const badge = () => screen.queryByText('ได้เหรียญตรา Designer');
  const retake = () => screen.queryByRole('link', { name: 'ทำแบบทดสอบอีกครั้ง' });
  const score = () => screen.getByText(/ตอบถูก 1 จาก 2 ข้อ/);

  describe('exam is passed', () => {
    describe('display', () => {
      it('should say so with the score and the badge', () => {
        renderResult(true);

        expect(title()).toBe('ผ่านแล้ว');
        expect(screen.getByText('Design exam')).toBeDefined();
        expect(score().textContent).toBe('ตอบถูก 1 จาก 2 ข้อ');
        expect(score().closest('p')?.className).toContain('right');
        expect(badge()).not.toBeNull();
        expect(retake()).toBeNull();
      });

      it('should list what was wrong below the next step', () => {
        renderResult(true);

        expect(screen.getByRole('heading', { level: 3 }).textContent).toBe(
          'ข้อที่ 2',
        );
        expect(
          screen
            .getByText('ขั้นต่อไปของคอร์ส')
            .compareDocumentPosition(screen.getByText('Second.')),
        ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
      });
    });
  });

  describe('exam is failed', () => {
    describe('display', () => {
      it('should say what passing takes and offer the exam again', () => {
        renderResult(false);

        expect(title()).toBe('ยังไม่ผ่าน');
        expect(score().textContent).toBe(
          'ตอบถูก 1 จาก 2 ข้อ ต้องตอบถูกอย่างน้อยครึ่งหนึ่งจึงจะผ่าน ทบทวนแล้วทำใหม่ได้',
        );
        expect(score().closest('p')?.className).toContain('wrong');
        expect(badge()).toBeNull();
        expect(retake()?.getAttribute('href')).toBe('/exams/design-exam');
      });
    });
  });
});
