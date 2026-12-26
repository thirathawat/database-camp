import { act, renderHook, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, useLocation, useNavigationType } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ExamKind,
  ExerciseKind,
  LocalProblemCode,
  RefusalCode,
} from 'modules/api/constants';
import type { Attempt, Exam } from 'modules/api/types';
import ApiError from 'modules/api/utils/ApiError';
import { AnswerStatus } from 'modules/exercise/constants';
import type { CheckedQuestion } from 'modules/exam/utils/checkQuestions/types';
import type { UseSubmitExamParams } from './types';

describe('useSubmitExam()', async () => {
  const submitAttemptSpy = vi.fn<(params: object) => Promise<Attempt>>();
  const removeSpy = vi.fn();
  /** What the stubbed random bytes give first. */
  const FIRST_ID = '01'.repeat(16);
  vi.doMock('modules/api/services/submitAttempt', () => ({
    default: submitAttemptSpy,
  }));
  vi.doMock('modules/exam/utils/draftStorage', () => ({
    default: { remove: removeSpy },
  }));

  const { default: useSubmitExam } = await import('.');

  const changeDraftSpy = vi.fn();
  const exam: Exam = {
    id: 'design-exam',
    kind: ExamKind.Topic,
    title: 'Design exam',
    instruction: '',
    revision: 3,
    questions: [],
  };
  const checked = (id: string, status: AnswerStatus): CheckedQuestion => ({
    question: {
      id,
      story: '',
      prompt: '',
      exercise: { kind: ExerciseKind.Grouping, groups: [], items: [] },
    },
    number: 1,
    answer: { kind: ExerciseKind.Grouping, items: [] },
    status,
  });
  const params: UseSubmitExamParams = {
    exam,
    learnerId: 'learner-1',
    checked: [
      checked('a', AnswerStatus.Complete),
      checked('b', AnswerStatus.Unanswered),
      checked('c', AnswerStatus.Partial),
    ],
    changeDraft: changeDraftSpy,
  };

  const Address = () => {
    const { pathname } = useLocation();
    return <output>{`${useNavigationType()} ${pathname}`}</output>;
  };
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={['/exams/design-exam']}>
      {children}
      <Address />
    </MemoryRouter>
  );
  const address = () => screen.getByRole('status').textContent;
  const renderSubmit = (overrides: Partial<UseSubmitExamParams> = {}) =>
    renderHook(({ current }) => useSubmitExam(current), {
      initialProps: { current: { ...params, ...overrides } },
      wrapper,
    });
  const sentId = (call: number) =>
    (submitAttemptSpy.mock.calls[call]?.[0] as { attemptId: string }).attemptId;

  beforeEach(() => {
    let count = 0;
    vi.spyOn(crypto, 'getRandomValues').mockImplementation((array) => {
      (array as Uint8Array).fill((count += 1));
      return array;
    });
    submitAttemptSpy.mockResolvedValue({ id: FIRST_ID } as Attempt);
  });

  describe('normal behavior', () => {
    it('should keep a new ID, then send the answered questions', async () => {
      const { result } = renderSubmit();

      await act(async () => result.current.submit());

      expect(changeDraftSpy).toHaveBeenCalledExactlyOnceWith({
        attemptId: FIRST_ID,
      });
      expect(changeDraftSpy).toHaveBeenCalledBefore(submitAttemptSpy);
      expect(submitAttemptSpy).toHaveBeenCalledExactlyOnceWith({
        examId: 'design-exam',
        attemptId: FIRST_ID,
        revision: 3,
        answers: [
          { questionId: 'a', answer: { kind: 'GROUPING', items: [] } },
          { questionId: 'c', answer: { kind: 'GROUPING', items: [] } },
        ],
      });
    });

    it('should drop the draft and put the result in place of the exam', async () => {
      const { result } = renderSubmit();

      await act(async () => result.current.submit());

      expect(removeSpy).toHaveBeenCalledExactlyOnceWith({
        learnerId: 'learner-1',
        examId: 'design-exam',
      });
      expect(address()).toBe(`REPLACE /attempts/${FIRST_ID}`);
    });

    it('should be sending until the reply and send only once', async () => {
      let reply: (attempt: Attempt) => void = () => {};
      submitAttemptSpy.mockReturnValue(
        new Promise((resolve) => {
          reply = resolve;
        }),
      );
      const { result } = renderSubmit();

      act(() => result.current.submit());
      expect(result.current.isSending).toBe(true);
      act(() => result.current.submit());
      await act(async () => reply({ id: 'x' } as Attempt));

      expect(submitAttemptSpy).toHaveBeenCalledOnce();
      expect(changeDraftSpy).toHaveBeenCalledOnce();
      expect(result.current.isSending).toBe(false);
    });
  });

  describe('the site is opened without HTTPS', () => {
    it('should still send, with a new ID of 32 hex digits', async () => {
      // As a browser is there: `randomUUID` is left out of it.
      vi.stubGlobal('crypto', {
        getRandomValues: crypto.getRandomValues.bind(crypto),
      });
      const { result } = renderSubmit();

      await act(async () => result.current.submit());

      expect(sentId(0)).toMatch(/^[0-9a-f]{32}$/);
    });
  });

  describe('an earlier try has an ID', () => {
    it('should send the same attempt again', async () => {
      const { result } = renderSubmit({ attemptId: 'attempt-9' });

      await act(async () => result.current.submit());

      expect(sentId(0)).toBe('attempt-9');
    });
  });

  describe('sending failed', () => {
    const failWith = (code: RefusalCode | LocalProblemCode) =>
      submitAttemptSpy.mockRejectedValueOnce(new ApiError({ code }));

    it('should keep the draft, stay and tell why', async () => {
      failWith(LocalProblemCode.NoReply);
      const { result } = renderSubmit();

      await act(async () => result.current.submit());

      expect(result.current.problem).toEqual({
        code: LocalProblemCode.NoReply,
      });
      expect(removeSpy).not.toHaveBeenCalled();
      expect(address()).toBe('POP /exams/design-exam');
    });

    it('should forget why once the exam has another revision', async () => {
      failWith(RefusalCode.ExamChanged);
      const { result, rerender } = renderSubmit();
      await act(async () => result.current.submit());

      rerender({ current: { ...params, exam: { ...exam, revision: 4 } } });

      expect(result.current.problem).toBeUndefined();
    });

    describe.each([
      { changed: 'a', expected: undefined },
      {
        changed: 'c',
        expected: { code: RefusalCode.AnswerUnfit, questionId: 'a' },
      },
    ])(
      'answer of a was refused, then $changed changes',
      ({ changed, expected }) => {
        it('should keep why only while the refused answer is there', async () => {
          submitAttemptSpy.mockRejectedValueOnce(
            new ApiError({
              code: RefusalCode.AnswerUnfit,
              questionId: 'a',
            }),
          );
          const { result, rerender } = renderSubmit();
          await act(async () => result.current.submit());

          rerender({
            current: {
              ...params,
              checked: params.checked.map((entry) =>
                entry.question.id === changed
                  ? {
                      ...entry,
                      answer: {
                        kind: ExerciseKind.Grouping,
                        items: [{ item: 'i', group: 'g' }],
                      },
                    }
                  : entry,
              ),
            },
          });

          expect(result.current.problem).toEqual(expected);
        });
      },
    );

    describe.each([
      {
        code: LocalProblemCode.NoReply,
        kept: { code: LocalProblemCode.NoReply },
      },
      {
        code: RefusalCode.AttemptIdTaken,
        kept: { code: RefusalCode.AttemptIdTaken },
      },
      {
        code: RefusalCode.TooManyAttempts,
        kept: { code: RefusalCode.TooManyAttempts },
      },
      { code: RefusalCode.ExamChanged, kept: undefined },
      { code: RefusalCode.AnswerUnfit, kept: undefined },
    ])('the next try is on its way after $code', ({ code, kept }) => {
      it('should keep a failure only while it offers that try', async () => {
        failWith(code);
        const { result } = renderSubmit();
        await act(async () => result.current.submit());
        submitAttemptSpy.mockReturnValue(new Promise(() => {}));

        act(() => result.current.submit());

        expect(result.current.isSending).toBe(true);
        expect(result.current.problem).toEqual(kept);
      });
    });

    it('should send the same attempt after too many, then drop the draft', async () => {
      failWith(RefusalCode.TooManyAttempts);
      const { result } = renderSubmit({ attemptId: 'attempt-9' });
      await act(async () => result.current.submit());
      expect(removeSpy).not.toHaveBeenCalled();

      await act(async () => result.current.submit());

      expect([sentId(0), sentId(1)]).toEqual(['attempt-9', 'attempt-9']);
      expect(removeSpy).toHaveBeenCalledOnce();
    });

    it('should make another ID when the ID is taken', async () => {
      failWith(RefusalCode.AttemptIdTaken);
      const { result } = renderSubmit({ attemptId: 'attempt-9' });
      await act(async () => result.current.submit());

      await act(async () => result.current.submit());

      expect([sentId(0), sentId(1)]).toEqual(['attempt-9', FIRST_ID]);
    });
  });
});
