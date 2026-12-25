import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';
import { AnswerStatus } from 'modules/exercise/constants';
import type { CheckedQuestion } from 'modules/exam/utils/checkQuestions/types';

describe('<ReviewItem />', async () => {
  const { default: ReviewItem } = await import('.');

  const onOpenQuestionSpy = vi.fn();
  const checked = (status: AnswerStatus): CheckedQuestion => ({
    question: {
      id: 'terms',
      story: '',
      prompt: '',
      exercise: { kind: ExerciseKind.Grouping, groups: [], items: [] },
    },
    number: 3,
    answer: { kind: ExerciseKind.Grouping, items: [] },
    status,
    problem: { control: '', message: 'มีคำตอบซ้ำ' },
  });
  const renderItem = (status: AnswerStatus) =>
    render(
      <ReviewItem
        checked={checked(status)}
        onOpenQuestion={onOpenQuestionSpy}
      />,
    );

  describe.each([
    { status: AnswerStatus.Unanswered, text: 'ข้อที่ 3: ยังไม่ได้ตอบ' },
    { status: AnswerStatus.Partial, text: 'ข้อที่ 3: ตอบไม่ครบ' },
    { status: AnswerStatus.Unfit, text: 'ข้อที่ 3: ต้องแก้ไข มีคำตอบซ้ำ' },
  ])('status = $status', ({ status, text }) => {
    describe('display', () => {
      it('should say what is wrong with the question', () => {
        renderItem(status);

        expect(screen.getByRole('link').textContent).toBe(text);
        expect(screen.getByRole('link').getAttribute('href')).toBe(
          '#question-3',
        );
      });
    });
  });

  describe('normal behavior', () => {
    describe('event', () => {
      it('should open the question and keep the address', async () => {
        renderItem(AnswerStatus.Partial);

        await userEvent.click(screen.getByRole('link'));

        expect(onOpenQuestionSpy).toHaveBeenCalledExactlyOnceWith('terms');
        expect(window.location.hash).toBe('');
      });
    });
  });
});
