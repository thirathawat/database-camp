import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';
import { AnswerStatus } from 'modules/exercise/constants';
import type { CheckedQuestion } from 'modules/exam/utils/checkQuestions/types';

describe('<ReviewList />', async () => {
  const { default: ReviewList } = await import('.');

  const onOpenQuestionSpy = vi.fn();
  const checked = (number: number): CheckedQuestion => ({
    question: {
      id: `q${number}`,
      story: '',
      prompt: '',
      exercise: { kind: ExerciseKind.Grouping, groups: [], items: [] },
    },
    number,
    answer: { kind: ExerciseKind.Grouping, items: [] },
    status: AnswerStatus.Partial,
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should list each question', () => {
        render(
          <ReviewList
            checked={[checked(2), checked(5)]}
            onOpenQuestion={onOpenQuestionSpy}
          />,
        );

        expect(
          screen.getAllByRole('listitem').map((item) => item.textContent),
        ).toEqual(['ข้อที่ 2: ตอบไม่ครบ', 'ข้อที่ 5: ตอบไม่ครบ']);
      });
    });

    describe('event', () => {
      it('should open the question that was chosen', async () => {
        render(
          <ReviewList
            checked={[checked(2), checked(5)]}
            onOpenQuestion={onOpenQuestionSpy}
          />,
        );

        await userEvent.click(
          screen.getByRole('link', { name: 'ข้อที่ 5: ตอบไม่ครบ' }),
        );

        expect(onOpenQuestionSpy).toHaveBeenCalledExactlyOnceWith('q5');
      });
    });
  });

  describe('every answer is complete', () => {
    describe('display', () => {
      it('should say so', () => {
        render(<ReviewList checked={[]} onOpenQuestion={onOpenQuestionSpy} />);

        expect(screen.getByText('ตอบครบทุกข้อแล้ว')).toBeDefined();
        expect(screen.queryByRole('list')).toBeNull();
      });
    });
  });
});
