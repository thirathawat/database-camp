import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ExamKind, SessionStatus } from 'modules/api/constants';
import SessionContext from 'modules/api/contexts/SessionContext';
import type { Attempt } from 'modules/api/types';

describe('<PlacementResult />', async () => {
  vi.doMock('modules/exam/pages/ResultPage/components/CourseNextStep', () => ({
    default: () => <p>ขั้นต่อไปของคอร์ส</p>,
  }));

  const { default: PlacementResult } = await import('.');

  const attempt = (recommendedTopics: Attempt['recommendedTopics']) =>
    ({
      examId: 'placement',
      kind: ExamKind.Placement,
      correctCount: 0,
      questionCount: 1,
      questions: [{ id: 'a', story: '', prompt: 'First.', isCorrect: false }],
      recommendedTopics,
    }) as Attempt;
  const renderResult = (recommendedTopics: Attempt['recommendedTopics']) =>
    render(
      <SessionContext
        value={{ status: SessionStatus.SignedOut, wasDeliberate: false }}
      >
        <PlacementResult attempt={attempt(recommendedTopics)} />
      </SessionContext>,
    );
  const order = (container: HTMLElement, texts: string[]) =>
    texts.map((text) => (container.textContent ?? '').indexOf(text));

  describe('some topics are recommended', () => {
    describe('display', () => {
      it('should name them, then the next step, then the score', () => {
        const { container } = renderResult([
          { id: 'design', title: 'Design' },
          { id: 'keys', title: 'Keys' },
        ]);

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
          'ผลแบบทดสอบก่อนเรียน',
        );
        expect(
          screen
            .getAllByRole('heading', { level: 2 })
            .map((heading) => heading.textContent),
        ).toEqual(['หัวข้อที่แนะนำให้เน้น', 'ข้อที่ตอบผิด']);
        expect(
          within(screen.getAllByRole('list')[0] as HTMLElement)
            .getAllByRole('listitem')
            .map((item) => item.textContent),
        ).toEqual(['Design', 'Keys']);
        const positions = order(container, [
          'Keys',
          'ขั้นต่อไปของคอร์ส',
          'ตอบถูก 0 จาก 1 ข้อ',
          'First.',
        ]);
        expect(positions).toEqual([...positions].sort((a, b) => a - b));
        expect(positions[0]).toBeGreaterThanOrEqual(0);
      });
    });
  });

  describe('no topic stands out', () => {
    describe('display', () => {
      it('should say so', () => {
        renderResult([]);

        expect(
          screen.getByRole('heading', {
            level: 2,
            name: 'ไม่มีหัวข้อที่ต้องเน้นเป็นพิเศษ',
          }),
        ).toBeDefined();
        // Only the wrong questions are listed.
        expect(screen.getAllByRole('list')).toHaveLength(1);
      });
    });
  });
});
