import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ExerciseKind,
  LocalProblemCode,
  RefusalCode,
} from 'modules/api/constants';
import type { SubmitAnswerParams } from 'modules/api/services/submitAnswer/types';
import type { AnswerResult, Exercise } from 'modules/api/types';
import ApiError from 'modules/api/utils/ApiError';
import getProblem from 'modules/api/utils/getProblem';
import { RequestKind } from 'modules/course/constants';
import { FeedbackKind } from 'modules/course/pages/ActivityPage/constants';
import type { ExclusiveRequest } from 'modules/course/hooks/useExclusiveRequest/types';

describe('useAnswerSubmission()', async () => {
  const submitAnswerSpy =
    vi.fn<(params: SubmitAnswerParams) => Promise<AnswerResult>>();
  vi.doMock('modules/api/services/submitAnswer', () => ({
    default: submitAnswerSpy,
  }));

  const { default: useAnswerSubmission } = await import('.');

  const exercise: Exercise = {
    kind: ExerciseKind.MultipleChoice,
    options: [{ id: 'a', text: 'Guest' }],
    choosesSeveral: false,
  };
  const answer = {
    kind: ExerciseKind.MultipleChoice as const,
    optionIds: ['a'],
  };

  const onRightSpy = vi.fn();
  const onRefusalSpy = vi.fn();
  const sendAsSpy = vi.fn<ExclusiveRequest['sendAs']>();
  const requests: ExclusiveRequest = { sendAs: sendAsSpy };

  const renderSubmission = (shown: Exercise = exercise) =>
    renderHook(() =>
      useAnswerSubmission({
        activityId: 'choice',
        exercise: shown,
        fieldId: 'field',
        requests,
        onRight: onRightSpy,
        onRefusal: onRefusalSpy,
      }),
    );

  beforeEach(() => {
    sendAsSpy.mockImplementation(async (_kind, request) => {
      try {
        await request();
        return undefined;
      } catch (error) {
        return getProblem(error);
      }
    });
    submitAnswerSpy.mockResolvedValue({
      isCorrect: true,
      pointsEarned: 10,
      points: 40,
    });
  });

  afterEach(() => {
    document.body.replaceChildren();
  });

  describe('answer is right', () => {
    it('should send it, keep the points earned and report it', async () => {
      const { result } = renderSubmission();

      await act(() => result.current.submit(answer));

      expect(sendAsSpy).toHaveBeenCalledExactlyOnceWith(
        RequestKind.Answer,
        expect.any(Function),
      );
      expect(submitAnswerSpy).toHaveBeenCalledExactlyOnceWith({
        activityId: 'choice',
        answer,
      });
      expect(result.current.feedback).toEqual({
        kind: FeedbackKind.Right,
        pointsEarned: 10,
      });
      expect(onRightSpy).toHaveBeenCalledOnce();
    });

    it('should forget the result when asked', async () => {
      const { result } = renderSubmission();
      await act(() => result.current.submit(answer));

      act(() => result.current.clearFeedback());

      expect(result.current.feedback).toBeUndefined();
    });
  });

  describe('answer is wrong', () => {
    it('should say so without reporting it as right', async () => {
      submitAnswerSpy.mockResolvedValue({
        isCorrect: false,
        pointsEarned: 0,
        points: 30,
      });
      const { result } = renderSubmission();

      await act(() => result.current.submit(answer));

      expect(result.current.feedback).toEqual({ kind: FeedbackKind.Wrong });
      expect(onRightSpy).not.toHaveBeenCalled();
    });
  });

  describe('answer is incomplete', () => {
    it('should send nothing, name the parts and move to the first', async () => {
      const control = document.createElement('input');
      const field = document.createElement('div');
      field.id = 'field-option-0';
      field.append(control);
      document.body.append(field);
      const { result } = renderSubmission();

      await act(() => result.current.submit({ ...answer, optionIds: [] }));

      expect(submitAnswerSpy).not.toHaveBeenCalled();
      expect(result.current.feedback).toEqual({
        kind: FeedbackKind.Incomplete,
        problems: [{ control: 'option-0', message: 'ยังไม่ได้เลือกคำตอบ' }],
      });
      expect(document.activeElement).toBe(control);
    });
  });

  describe('answer is half filled', () => {
    it('should send nothing and name the empty part', async () => {
      const { result } = renderSubmission({
        kind: ExerciseKind.Matching,
        lefts: ['Guest', 'Room'],
        rights: ['name', 'number'],
      });

      await act(() =>
        result.current.submit({
          kind: ExerciseKind.Matching,
          pairs: [
            { left: 'Guest', right: 'name' },
            { left: 'Room', right: '' },
          ],
        }),
      );

      expect(submitAnswerSpy).not.toHaveBeenCalled();
      expect(result.current.feedback).toEqual({
        kind: FeedbackKind.Incomplete,
        problems: [{ control: 'item-1', message: 'ยังไม่ได้เลือกคำตอบของ "Room"' }],
      });
    });
  });

  describe('another answer is being sent', () => {
    it('should forget the result of the one before', async () => {
      submitAnswerSpy.mockResolvedValueOnce({
        isCorrect: false,
        pointsEarned: 0,
        points: 30,
      });
      submitAnswerSpy.mockReturnValue(new Promise(() => {}));
      const { result } = renderSubmission();
      await act(() => result.current.submit(answer));

      await act(async () => {
        void result.current.submit(answer);
      });

      expect(result.current.feedback).toBeUndefined();
    });
  });

  describe('request is refused or unanswered', () => {
    it.each([
      LocalProblemCode.NoReply,
      RefusalCode.AnswerUnfit,
      RefusalCode.SignedOut,
    ])('should keep %s and report it', async (code) => {
      submitAnswerSpy.mockRejectedValue(new ApiError({ code }));
      const { result } = renderSubmission();

      await act(() => result.current.submit(answer));

      expect(result.current.feedback).toEqual({
        kind: FeedbackKind.Refused,
        code,
      });
      expect(onRefusalSpy).toHaveBeenCalledExactlyOnceWith(code);
    });
  });

  describe('another request is under way', () => {
    it('should send nothing and leave no result', async () => {
      sendAsSpy.mockResolvedValue(undefined);
      const { result } = renderSubmission();

      await act(() => result.current.submit(answer));

      expect(submitAnswerSpy).not.toHaveBeenCalled();
      expect(result.current.feedback).toBeUndefined();
    });
  });
});
