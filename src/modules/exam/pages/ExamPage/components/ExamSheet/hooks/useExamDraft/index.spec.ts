import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ExamKind, ExerciseKind } from 'modules/api/constants';
import type { Exam, Question } from 'modules/api/types';
import { ExamStage } from 'modules/exam/constants';
import type { ExamDraft } from 'modules/exam/types';

describe('useExamDraft()', async () => {
  const loadSpy = vi.fn<() => ExamDraft | undefined>();
  const saveSpy = vi.fn();
  vi.doMock('modules/exam/utils/draftStorage', () => ({
    default: { load: loadSpy, save: saveSpy },
  }));

  const { default: useExamDraft } = await import('.');

  const entityQuestion: Question = {
    id: 'entity',
    story: '',
    prompt: '',
    exercise: {
      kind: ExerciseKind.MultipleChoice,
      options: [
        { id: 'a', text: 'Guest' },
        { id: 'b', text: 'Room' },
      ],
      choosesSeveral: false,
    },
  };
  const exam: Exam = {
    id: 'design-exam',
    kind: ExamKind.Topic,
    title: 'Design exam',
    instruction: '',
    revision: 3,
    questions: [entityQuestion],
  };
  const choice = (optionId: string) => ({
    entity: {
      kind: ExerciseKind.MultipleChoice as const,
      optionIds: [optionId],
    },
  });
  const question = {
    stage: ExamStage.Question,
    questionId: 'entity',
  } as const;

  const renderDraft = () =>
    renderHook(
      ({ current }) => useExamDraft({ exam: current, learnerId: 'learner-1' }),
      { initialProps: { current: exam } },
    );

  beforeEach(() => {
    loadSpy.mockReturnValue(undefined);
  });

  describe('normal behavior', () => {
    it('should begin before the exam and save nothing yet', () => {
      const { result } = renderDraft();

      expect(result.current.draft.place).toEqual({ stage: ExamStage.Intro });
      expect(result.current.draft.revision).toBe(3);
      expect(result.current.shouldFocus).toBe(false);
      expect(loadSpy).toHaveBeenCalledWith({
        learnerId: 'learner-1',
        examId: 'design-exam',
      });
      expect(saveSpy).not.toHaveBeenCalled();
    });

    it('should save every change for the learner and the exam', () => {
      const { result } = renderDraft();

      act(() => result.current.changeDraft({ answers: choice('b') }));

      expect(result.current.draft.answers).toEqual(choice('b'));
      expect(result.current.shouldFocus).toBe(false);
      expect(saveSpy).toHaveBeenCalledExactlyOnceWith({
        learnerId: 'learner-1',
        examId: 'design-exam',
        draft: {
          revision: 3,
          place: { stage: ExamStage.Intro },
          answers: choice('b'),
        },
      });
    });

    it('should give the focus to where the learner moved', () => {
      const { result } = renderDraft();

      act(() => result.current.moveTo(question));

      expect(result.current.draft.place).toEqual(question);
      expect(result.current.shouldFocus).toBe(true);
      expect(saveSpy).toHaveBeenCalledOnce();
    });
  });

  describe('something was kept', () => {
    it('should continue with what still fits', () => {
      loadSpy.mockReturnValue({
        revision: 2,
        place: question,
        answers: choice('gone'),
      });

      const { result } = renderDraft();

      expect(result.current.draft.place).toEqual(question);
      expect(result.current.draft.answers).toEqual({
        entity: { kind: ExerciseKind.MultipleChoice, optionIds: [] },
      });
    });
  });

  describe('the exam is opened again at the same revision', () => {
    it('should not change an answer', () => {
      loadSpy.mockReturnValue({
        revision: 3,
        place: question,
        answers: choice('gone'),
      });

      const { result } = renderDraft();

      expect(result.current.draft.answers).toEqual(choice('gone'));
    });
  });

  describe('the exam gets another revision', () => {
    it('should fit the answers to it without reading storage again', () => {
      const { result, rerender } = renderDraft();
      act(() => result.current.changeDraft({ answers: choice('b') }));
      loadSpy.mockClear();
      const changed: Exam = {
        ...exam,
        revision: 4,
        questions: [
          {
            ...entityQuestion,
            exercise: {
              kind: ExerciseKind.MultipleChoice,
              options: [{ id: 'a', text: 'Guest' }],
              choosesSeveral: false,
            },
          },
        ],
      };

      rerender({ current: changed });

      expect(result.current.draft.answers).toEqual({
        entity: { kind: ExerciseKind.MultipleChoice, optionIds: [] },
      });
      expect(loadSpy).not.toHaveBeenCalled();
      expect(result.current.draft.revision).toBe(4);
    });

    it('should give the focus to what shows next', () => {
      const { result, rerender } = renderDraft();

      rerender({ current: { ...exam, revision: 4 } });

      expect(result.current.shouldFocus).toBe(true);
    });
  });
});
