import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  ExerciseKind,
  LocalProblemCode,
  RefusalCode,
} from 'modules/api/constants';
import type { Problem } from 'modules/api/types';
import type { CheckedQuestion } from 'modules/exam/utils/checkQuestions/types';
import { AnswerStatus } from 'modules/exercise/constants';

describe('<SendProblem />', async () => {
  const { default: SendProblem } = await import('.');

  const onRetrySpy = vi.fn();
  const onOpenQuestionSpy = vi.fn();
  const onReloadSpy = vi.fn();
  const entry = (id: string, number: number): CheckedQuestion => ({
    question: {
      id,
      story: '',
      prompt: '',
      exercise: { kind: ExerciseKind.Grouping, groups: [], items: [] },
    },
    number,
    answer: { kind: ExerciseKind.Grouping, items: [] },
    status: AnswerStatus.Complete,
  });
  const checked = [entry('a', 1), entry('b', 2)];

  const view = (
    problem: Problem,
    { isSending = false, isReloadFailed = false, isReloading = false } = {},
  ) => (
    <SendProblem
      problem={problem}
      checked={checked}
      isSending={isSending}
      isReloadFailed={isReloadFailed}
      isReloading={isReloading}
      onRetry={onRetrySpy}
      onOpenQuestion={onOpenQuestionSpy}
      onReload={onReloadSpy}
    />
  );
  const said = () => screen.getByRole('alert').textContent;
  const press = (name: string) =>
    userEvent.click(screen.getByRole('button', { name }));

  const UNKNOWN = 'ยังไม่ทราบผล คำตอบอาจไปถึงหรือไม่ถึง ส่งอีกครั้งได้ ไม่นับเป็นสองครั้ง';

  describe.each([
    { code: LocalProblemCode.NoReply },
    { code: LocalProblemCode.ReplyUnreadable },
    { code: RefusalCode.Unexpected },
  ])('outcome is unknown: $code', ({ code }) => {
    describe('event', () => {
      it('should say so and send the same attempt again', async () => {
        render(view({ code }));
        expect(said()).toContain(UNKNOWN);

        await press('ลองอีกครั้ง');

        expect(onRetrySpy).toHaveBeenCalledOnce();
      });
    });
  });

  describe('the next try is on its way', () => {
    describe('display', () => {
      it('should keep the button, working', () => {
        const problem = { code: LocalProblemCode.NoReply };
        const { rerender } = render(view(problem));
        const button = screen.getByRole('button', { name: 'ลองอีกครั้ง' });

        rerender(view(problem, { isSending: true }));

        expect(screen.getByRole('button', { name: 'กำลังลองอีกครั้ง' })).toBe(
          button,
        );
        expect(button.getAttribute('aria-disabled')).toBe('true');
      });
    });
  });

  describe('attempt ID is taken', () => {
    describe('event', () => {
      it('should say that nothing was counted and send again', async () => {
        render(view({ code: RefusalCode.AttemptIdTaken }));
        expect(said()).toContain('ส่งไม่สำเร็จ ยังไม่ได้นับผล');

        await press('ลองอีกครั้ง');

        expect(onRetrySpy).toHaveBeenCalledOnce();
      });
    });
  });

  describe('too many attempts within an hour', () => {
    describe('event', () => {
      it('should say that the answers stay and can be sent later', async () => {
        render(view({ code: RefusalCode.TooManyAttempts }));
        expect(said()).toContain(
          'ส่งข้อสอบหลายครั้งเกินไปภายในหนึ่งชั่วโมง ครั้งนี้ยังไม่ได้นับผล คำตอบยังอยู่ ส่งคำตอบชุดเดิมได้ในภายหลัง',
        );

        await press('ลองอีกครั้ง');

        expect(onRetrySpy).toHaveBeenCalledOnce();
      });
    });
  });

  describe('an answer is refused', () => {
    describe('event', () => {
      it('should open the question to correct and keep the address', async () => {
        render(view({ code: RefusalCode.AnswerUnfit, questionId: 'b' }));
        expect(said()).toContain('ยังไม่ได้นับผล');
        expect(screen.getByRole('link').getAttribute('href')).toBe(
          '#question-2',
        );

        await userEvent.click(
          screen.getByRole('link', { name: 'แก้คำตอบข้อที่ 2' }),
        );

        expect(onOpenQuestionSpy).toHaveBeenCalledExactlyOnceWith('b');
        expect(window.location.hash).toBe('');
        expect(screen.queryByRole('button')).toBeNull();
      });
    });
  });

  describe('a refusal names no question of the exam', () => {
    describe('display', () => {
      it('should ask to check the answers', () => {
        render(view({ code: RefusalCode.AnswerUnfit, questionId: 'gone' }));

        expect(said()).toBe('ยังไม่ได้นับผล มีคำตอบที่ใช้ไม่ได้ ตรวจคำตอบแล้วส่งอีกครั้ง');
        expect(screen.queryByRole('link')).toBeNull();
      });
    });
  });

  describe('the questions changed', () => {
    const changed = { code: RefusalCode.ExamChanged };
    const load = () => screen.getByRole('button', { name: 'โหลดคำถามใหม่' });

    describe('event', () => {
      it('should say that nothing was counted and load them', async () => {
        render(view(changed));
        expect(said()).toContain('คำถามเปลี่ยนไปแล้ว ยังไม่ได้นับผล');

        await press('โหลดคำถามใหม่');

        expect(onReloadSpy).toHaveBeenCalledOnce();
      });
    });

    describe('display', () => {
      it('should keep the button, working, while they load', () => {
        const { rerender } = render(view(changed));
        const button = load();

        rerender(view(changed, { isReloading: true }));

        expect(screen.getByRole('button', { name: 'กำลังโหลด' })).toBe(button);
        expect(button.getAttribute('aria-disabled')).toBe('true');
      });

      it('should say that loading failed and offer it again', () => {
        render(view(changed, { isReloadFailed: true }));

        expect(said()).toContain('โหลดคำถามใหม่ไม่สำเร็จ');
        expect(load()).toBeDefined();
      });

      it('should not show the old failure while loading again', () => {
        render(view(changed, { isReloadFailed: true, isReloading: true }));

        expect(said()).not.toContain('โหลดคำถามใหม่ไม่สำเร็จ');
        expect(screen.getByRole('button', { name: 'กำลังโหลด' })).toBeDefined();
      });
    });
  });
});
