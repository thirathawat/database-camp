import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ExerciseKind, Flaw } from 'modules/api/constants';
import type { Exercise } from 'modules/api/types';
import type { UseDraftAnswerParams } from './types';

describe('useDraftAnswer()', async () => {
  const { default: useDraftAnswer } = await import('.');

  const matching = (rights: string[]): Exercise => ({
    kind: ExerciseKind.Matching,
    lefts: ['Attribute', 'Relation'],
    rights,
  });
  const review: Exercise = {
    kind: ExerciseKind.PeerReview,
    diagramActivityId: 'draw',
  };

  const renderDraft = (initialProps: UseDraftAnswerParams) =>
    renderHook((params: UseDraftAnswerParams) => useDraftAnswer(params), {
      initialProps,
    });

  const chosen = {
    kind: ExerciseKind.Matching as const,
    pairs: [
      { left: 'Attribute', right: 'Column' },
      { left: 'Relation', right: 'Table' },
    ],
  };

  describe('normal behavior', () => {
    it('should begin empty and keep what the learner sets', () => {
      const exercise = matching(['Column', 'Table']);
      const { result, rerender } = renderDraft({ exercise });
      expect(result.current[0]).toEqual({
        kind: ExerciseKind.Matching,
        pairs: [
          { left: 'Attribute', right: '' },
          { left: 'Relation', right: '' },
        ],
      });

      act(() => result.current[1](chosen));
      rerender({ exercise });

      expect(result.current[0]).toEqual(chosen);
    });
  });

  describe('the exercise is loaded again', () => {
    it('should keep the parts that still fit', () => {
      const { result, rerender } = renderDraft({
        exercise: matching(['Column', 'Table']),
      });
      act(() => result.current[1](chosen));

      rerender({ exercise: matching(['Column', 'Row']) });

      expect(result.current[0]).toEqual({
        kind: ExerciseKind.Matching,
        pairs: [
          { left: 'Attribute', right: 'Column' },
          { left: 'Relation', right: '' },
        ],
      });
    });
  });

  describe('another diagram is under review', () => {
    it('should begin again for that diagram', () => {
      const { result, rerender } = renderDraft({
        exercise: review,
        submissionId: 'first',
      });
      act(() =>
        result.current[1]({
          kind: ExerciseKind.PeerReview,
          submissionId: 'first',
          flaws: [Flaw.MissingTable],
        }),
      );

      rerender({ exercise: review, submissionId: 'second' });

      expect(result.current[0]).toStrictEqual({
        kind: ExerciseKind.PeerReview,
        submissionId: 'second',
      });
    });
  });
});
