import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ExerciseKind, Flaw } from 'modules/api/constants';
import type { AnswerOf } from 'modules/api/types';
import PeerReviewField from '.';

const onAnswerChangeSpy = vi.fn();
const answer: AnswerOf<ExerciseKind.PeerReview> = {
  kind: ExerciseKind.PeerReview,
  submissionId: 's1',
  flaws: [Flaw.WrongKey, Flaw.ExtraTable],
};

describe('<PeerReviewField />', () => {
  describe('nothing chosen yet', () => {
    const fresh: AnswerOf<ExerciseKind.PeerReview> = {
      kind: ExerciseKind.PeerReview,
      submissionId: 's1',
    };

    describe('display', () => {
      it('should have no box checked', () => {
        render(
          <PeerReviewField
            id="q1"
            answer={fresh}
            onAnswerChange={onAnswerChangeSpy}
          />,
        );

        expect(screen.queryAllByRole('checkbox', { checked: true })).toEqual(
          [],
        );
      });
    });

    describe('event', () => {
      it('should report that there is no flaw once it is chosen', async () => {
        const user = userEvent.setup();
        onAnswerChangeSpy.mockClear();
        render(
          <PeerReviewField
            id="q1"
            answer={fresh}
            onAnswerChange={onAnswerChangeSpy}
          />,
        );

        await user.click(
          screen.getByRole('checkbox', { name: 'ไม่พบข้อผิดพลาด' }),
        );

        expect(onAnswerChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...fresh,
          flaws: [],
        });
      });
    });
  });

  describe.each`
    condition            | flaws              | name
    ${'the last flaw'}   | ${[Flaw.WrongKey]} | ${'กำหนดคีย์ผิด'}
    ${'"no flaw" again'} | ${[]}              | ${'ไม่พบข้อผิดพลาด'}
  `('unchecking $condition', ({ flaws, name }) => {
    describe('event', () => {
      it('should go back to nothing chosen', async () => {
        const user = userEvent.setup();
        onAnswerChangeSpy.mockClear();
        render(
          <PeerReviewField
            id="q1"
            answer={{ ...answer, flaws: flaws as Flaw[] }}
            onAnswerChange={onAnswerChangeSpy}
          />,
        );

        await user.click(screen.getByRole('checkbox', { name }));

        expect(onAnswerChangeSpy).toHaveBeenCalledExactlyOnceWith({
          kind: ExerciseKind.PeerReview,
          submissionId: 's1',
          flaws: undefined,
        });
      });
    });
  });

  describe('without a diagram', () => {
    describe('display', () => {
      it('should offer the eight flaws and none', () => {
        render(
          <PeerReviewField
            id="q1"
            answer={answer}
            onAnswerChange={onAnswerChangeSpy}
          />,
        );

        expect(screen.getAllByRole('checkbox')).toHaveLength(9);
      });
    });

    describe('event', () => {
      it.each`
        name              | flaws
        ${'กำหนดคีย์ผิด'}    | ${[Flaw.ExtraTable]}
        ${'ขาดตาราง'}     | ${[Flaw.MissingTable, Flaw.ExtraTable, Flaw.WrongKey]}
        ${'ไม่พบข้อผิดพลาด'} | ${[]}
      `('should report the flaws after $name', async ({ name, flaws }) => {
        const user = userEvent.setup();
        onAnswerChangeSpy.mockClear();
        render(
          <PeerReviewField
            id="q1"
            answer={answer}
            onAnswerChange={onAnswerChangeSpy}
          />,
        );

        await user.click(screen.getByRole('checkbox', { name }));

        expect(onAnswerChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...answer,
          flaws,
        });
      });
    });
  });
});
