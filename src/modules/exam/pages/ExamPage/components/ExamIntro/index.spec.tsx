import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ExamKind, ExerciseKind } from 'modules/api/constants';
import type { Exam } from 'modules/api/types';

describe('<ExamIntro />', async () => {
  const { default: ExamIntro } = await import('.');

  const onStartSpy = vi.fn();
  const question = { id: 'q', story: '', prompt: 'Which?' };
  const exercise = {
    kind: ExerciseKind.Matching as const,
    lefts: [],
    rights: [],
  };
  const exam: Exam = {
    id: 'design-exam',
    kind: ExamKind.Topic,
    title: 'Design exam',
    instruction: 'Answer *every* question.',
    badgeName: 'Designer',
    revision: 3,
    questions: [
      { ...question, exercise },
      { ...question, id: 'r', exercise },
    ],
  };

  const PASSING = 'ต้องตอบถูกอย่างน้อยครึ่งหนึ่งของคำถามจึงจะผ่าน';
  const ONCE = 'ทำได้ครั้งเดียว จะนับว่าทำแล้วก็ต่อเมื่อส่งคำตอบ การเริ่มทำหรือออกกลางคันไม่นับ';

  describe('normal behavior', () => {
    describe('display', () => {
      it('should give the instruction, what passing takes and the badge', () => {
        render(<ExamIntro exam={exam} onStart={onStartSpy} />);

        expect(screen.getByText('every').tagName).toBe('EM');
        expect(screen.getByText('มี 2 ข้อ')).toBeDefined();
        expect(screen.getByText(PASSING)).toBeDefined();
        expect(screen.getByText('ผ่านแล้วได้เหรียญตรา Designer')).toBeDefined();
        expect(screen.queryByText(ONCE)).toBeNull();
      });
    });

    describe('event', () => {
      it('should start with the only orange button', async () => {
        const user = userEvent.setup();
        render(<ExamIntro exam={exam} onStart={onStartSpy} />);
        const button = screen.getByRole('button', {
          name: 'เริ่มทำแบบทดสอบ',
        });

        await user.click(button);

        expect(button.className).toContain('nextStep');
        expect(onStartSpy).toHaveBeenCalledOnce();
      });
    });
  });

  describe('exam is the placement test', () => {
    describe('display', () => {
      it('should say what it is for and that it can be taken once', () => {
        const placement = {
          ...exam,
          kind: ExamKind.Placement,
          badgeName: undefined,
        };

        render(<ExamIntro exam={placement} onStart={onStartSpy} />);

        expect(
          screen.getByText('ผลใช้แนะนำหัวข้อที่ควรเน้น ไม่มีผ่านหรือไม่ผ่าน'),
        ).toBeDefined();
        expect(screen.getByText(ONCE)).toBeDefined();
        expect(screen.queryByText(PASSING)).toBeNull();
        expect(screen.queryByText(/เหรียญตรา/)).toBeNull();
      });
    });
  });
});
