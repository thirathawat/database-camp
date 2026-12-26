import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';
import type { Exercise } from 'modules/api/types';

describe('useRefusedAnswer()', async () => {
  const { default: useRefusedAnswer } = await import('.');

  const grouping: Exercise = {
    kind: ExerciseKind.Grouping,
    groups: ['Entity'],
    items: ['Guest'],
  };
  const matching: Exercise = {
    kind: ExerciseKind.Matching,
    lefts: ['Attribute'],
    rights: ['Column'],
  };
  const peerReview: Exercise = {
    kind: ExerciseKind.PeerReview,
    diagramActivityId: 'draw',
  };
  const directions: [string, Exercise, Exercise][] = [
    ['to', grouping, peerReview],
    ['from', peerReview, grouping],
  ];

  const renderRefused = (initialProps: Exercise) =>
    renderHook(useRefusedAnswer, { initialProps });

  describe('no answer was refused', () => {
    it.each(directions)(
      'should have nothing to tell, %s a peer review',
      (_direction, before, after) => {
        const { result, rerender } = renderRefused(before);

        rerender(after);

        expect(result.current.isRefusedFormGone).toBe(false);
      },
    );
  });

  describe('an answer was refused', () => {
    it.each(directions)(
      'should tell once the form is replaced, %s a peer review',
      (_direction, before, after) => {
        const { result, rerender } = renderRefused(before);
        act(() => result.current.rememberRefusal());
        expect(result.current.isRefusedFormGone).toBe(false);

        rerender(after);

        expect(result.current.isRefusedFormGone).toBe(true);
      },
    );

    it('should take the exercise the answer was sent for', () => {
      const { result, rerender } = renderRefused(grouping);
      const { rememberRefusal } = result.current;

      rerender(peerReview);
      act(() => rememberRefusal());

      expect(result.current.isRefusedFormGone).toBe(true);
    });

    it('should have nothing to tell between two graded kinds', () => {
      const { result, rerender } = renderRefused(grouping);
      act(() => result.current.rememberRefusal());

      rerender(matching);

      expect(result.current.isRefusedFormGone).toBe(false);
    });
  });

  describe('the learner answers again', () => {
    it.each(directions)(
      'should drop it on the new form, %s a peer review',
      (_direction, before, after) => {
        const { result, rerender } = renderRefused(before);
        act(() => result.current.rememberRefusal());
        rerender(after);

        act(() => result.current.handleNewAnswer());

        expect(result.current.isRefusedFormGone).toBe(false);
      },
    );

    it('should keep it on the refused form, which has not told yet', () => {
      const { result, rerender } = renderRefused(grouping);
      act(() => result.current.rememberRefusal());

      act(() => result.current.handleNewAnswer());
      rerender(peerReview);

      expect(result.current.isRefusedFormGone).toBe(true);
    });

    it('should drop it on a new version of the same form', () => {
      const { result, rerender } = renderRefused(grouping);
      act(() => result.current.rememberRefusal());
      rerender({ ...grouping });

      act(() => result.current.handleNewAnswer());
      rerender(peerReview);

      expect(result.current.isRefusedFormGone).toBe(false);
    });
  });

  describe('an answer was right since', () => {
    it('should have nothing to tell, even from the refused form', () => {
      const { result, rerender } = renderRefused(grouping);
      act(() => result.current.rememberRefusal());

      act(() => result.current.forgetRefusal());
      rerender(peerReview);

      expect(result.current.isRefusedFormGone).toBe(false);
    });
  });
});
