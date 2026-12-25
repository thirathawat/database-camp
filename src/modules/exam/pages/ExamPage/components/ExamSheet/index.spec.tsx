import { act, render, screen, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { useState, type ReactNode } from 'react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ATTEMPT_SCHEMA,
  EXAM_SCHEMA,
  ExerciseKind,
  LocalProblemCode,
  RefusalCode,
} from 'modules/api/constants';
import type submitAttempt from 'modules/api/services/submitAttempt';
import readSample from 'modules/api/testUtils/readSample';
import type { Exam } from 'modules/api/types';
import ApiError from 'modules/api/utils/ApiError';
import type { ClosedExamProps } from 'modules/exam/pages/ExamPage/components/ClosedExam/types';
import * as v from 'valibot';

describe('<ExamSheet />', async () => {
  const ClosedExamSpy = vi.fn<(props: ClosedExamProps) => ReactNode>(() => (
    <p>ปิดแล้ว</p>
  ));
  vi.doMock('modules/exam/pages/ExamPage/components/ClosedExam', () => ({
    default: ClosedExamSpy,
  }));
  const submitAttemptSpy = vi.fn<typeof submitAttempt>();
  vi.doMock('modules/api/services/submitAttempt', () => ({
    default: submitAttemptSpy,
  }));

  const { default: ExamSheet } = await import('.');

  const exam: Exam = v.parse(EXAM_SCHEMA, readSample('responses/exam.json'));
  const attempt = v.parse(ATTEMPT_SCHEMA, readSample('responses/attempt.json'));
  const withoutRoom: Exam = {
    ...exam,
    revision: 4,
    questions: exam.questions.map((question) =>
      question.exercise.kind === ExerciseKind.MultipleChoice
        ? {
            ...question,
            exercise: {
              ...question.exercise,
              options: [{ id: 'a', text: 'Guest' }],
            },
          }
        : question,
    ),
  };
  const onReloadSpy = vi.fn();
  const DRAFT_KEY = 'database-camp:exam-draft:learner-1:design-exam';

  const sent = (call: number) => submitAttemptSpy.mock.calls[call]?.[0];

  interface PageProps {
    /** The exam that loading the questions again brings. */
    changed?: Exam | Promise<Exam>;
    shouldFocusTitle?: boolean;
    isReloadFailed?: boolean;
    isReloading?: boolean;
  }
  const Page = ({
    changed = exam,
    shouldFocusTitle = false,
    isReloadFailed = false,
    isReloading = false,
  }: PageProps) => {
    const [current, setCurrent] = useState(exam);
    const handleReload = () => {
      onReloadSpy();
      if (changed instanceof Promise) {
        void changed.then(setCurrent);
        return;
      }
      setCurrent(changed);
    };
    return (
      <ExamSheet
        exam={current}
        learnerId="learner-1"
        isReloadFailed={isReloadFailed}
        isReloading={isReloading}
        onReload={handleReload}
        shouldFocusTitle={shouldFocusTitle}
      />
    );
  };

  const renderSheet = (props: PageProps = {}) => {
    const router = createMemoryRouter(
      [
        {
          path: '/exams/:examId',
          element: <Page {...props} />,
        },
        { path: '/exams', element: <p>รายการ</p> },
        { path: '/attempts/:attemptId', element: <p>ผล</p> },
      ],
      { initialEntries: ['/exams', '/exams/design-exam'], initialIndex: 1 },
    );
    const view = render(<RouterProvider router={router} />);
    return { ...view, router };
  };

  const press = (user: UserEvent, name: string) =>
    user.click(screen.getByRole('button', { name }));
  const stepTitle = () => screen.getByRole('heading', { level: 2 });
  const isNavigationHidden = () =>
    document.querySelector('[data-hides-navigation]') !== null;
  const guest = () => screen.getByRole('radio', { name: 'Guest' });
  const isGuestChosen = () => (guest() as HTMLInputElement).checked;

  /** Starts, answers the first question and goes on to the review. */
  const answerFirst = async (user: UserEvent) => {
    await press(user, 'เริ่มทำแบบทดสอบ');
    await user.click(guest());
    await press(user, 'ไปหน้าตรวจคำตอบ');
  };
  const submit = async (user: UserEvent) => {
    await press(user, 'ส่งแบบทดสอบ');
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'ยืนยันส่ง',
      }),
    );
  };

  beforeEach(() => {
    sessionStorage.clear();
    submitAttemptSpy.mockImplementation(async () => attempt);
  });

  describe('before it starts', () => {
    describe('display', () => {
      it('should introduce the exam and keep the navigation', () => {
        renderSheet();

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
          'Design exam',
        );
        expect(
          screen.getByRole('button', { name: 'เริ่มทำแบบทดสอบ' }),
        ).toBeDefined();
        expect(isNavigationHidden()).toBe(false);
        expect(screen.queryByRole('link')).toBeNull();
      });
    });
  });

  describe('it comes in place of a page that had failed', () => {
    describe('display', () => {
      it('should give the focus to the title', () => {
        renderSheet({ shouldFocusTitle: true });

        expect(document.activeElement).toBe(
          screen.getByRole('heading', { level: 1 }),
        );
      });
    });
  });

  describe('answering', () => {
    describe('event', () => {
      it('should take the whole screen, with a way out', async () => {
        const user = userEvent.setup();
        renderSheet();

        await press(user, 'เริ่มทำแบบทดสอบ');

        expect(stepTitle().textContent).toBe('ข้อที่ 1 จาก 2');
        expect(document.activeElement).toBe(stepTitle());
        expect(isNavigationHidden()).toBe(true);
        expect(
          screen
            .getByRole('link', { name: 'ออกจากแบบทดสอบ' })
            .getAttribute('href'),
        ).toBe('/exams');
      });

      it('should show one question at a time and keep the answers', async () => {
        const user = userEvent.setup();
        renderSheet();
        await press(user, 'เริ่มทำแบบทดสอบ');
        await user.click(guest());

        await press(user, 'ข้อถัดไป');
        expect(stepTitle().textContent).toBe('ข้อที่ 2 จาก 2');
        expect(screen.queryByRole('radio')).toBeNull();
        await press(user, 'ข้อก่อนหน้า');

        expect(isGuestChosen()).toBe(true);
        expect(document.activeElement).toBe(stepTitle());
      });

      it('should open where it was after a reload', async () => {
        const user = userEvent.setup();
        const first = renderSheet();
        await press(user, 'เริ่มทำแบบทดสอบ');
        await user.click(guest());
        await press(user, 'ข้อถัดไป');
        await user.selectOptions(
          screen.getByRole('combobox', { name: /Attribute/ }),
          'Column',
        );
        first.unmount();

        renderSheet();

        expect(stepTitle().textContent).toBe('ข้อที่ 2 จาก 2');
        expect(document.activeElement).toBe(document.body);
        expect(
          (
            screen.getByRole('combobox', {
              name: /Attribute/,
            }) as HTMLSelectElement
          ).value,
        ).not.toBe('');
        await press(user, 'ข้อก่อนหน้า');
        expect(isGuestChosen()).toBe(true);
      });

      it('should open the review after a reload and leave the focus alone', async () => {
        const first = renderSheet();
        await answerFirst(userEvent.setup());
        first.unmount();

        renderSheet();

        expect(stepTitle().textContent).toBe('ตรวจคำตอบก่อนส่ง');
        expect(document.activeElement).toBe(document.body);
      });

      it('should leave on Back and keep the answers', async () => {
        const user = userEvent.setup();
        const { router } = renderSheet();
        await press(user, 'เริ่มทำแบบทดสอบ');
        await user.click(guest());
        await press(user, 'ข้อถัดไป');

        await act(() => router.navigate(-1));
        expect(screen.getByText('รายการ')).toBeDefined();
        await act(() => router.navigate(1));

        expect(stepTitle().textContent).toBe('ข้อที่ 2 จาก 2');
        await press(user, 'ข้อก่อนหน้า');
        expect(isGuestChosen()).toBe(true);
      });

      it('should go on without storage', async () => {
        const denied = () => {
          throw new DOMException('no', 'SecurityError');
        };
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(denied);
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(denied);
        vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(denied);
        const user = userEvent.setup();
        const { router } = renderSheet();

        await answerFirst(user);
        await submit(user);

        expect(router.state.location.pathname).toBe('/attempts/attempt-1');
      });
    });
  });

  describe('submitting', () => {
    describe('event', () => {
      it('should send the answered questions and open the result', async () => {
        const user = userEvent.setup();
        const { router } = renderSheet();
        await answerFirst(user);
        expect(
          screen.getByRole('link', { name: 'ข้อที่ 2: ยังไม่ได้ตอบ' }),
        ).toBeDefined();

        await submit(user);

        expect(sent(0)).toEqual({
          examId: 'design-exam',
          attemptId: expect.stringMatching(/^[0-9a-f]{32}$/),
          revision: 3,
          answers: [
            {
              questionId: 'entity',
              answer: { kind: 'MULTIPLE_CHOICE', optionIds: ['a'] },
            },
          ],
        });
        expect(router.state.location.pathname).toBe('/attempts/attempt-1');
        expect(sessionStorage.getItem(DRAFT_KEY)).toBeNull();
      });

      it('should send the same attempt again after no reply', async () => {
        submitAttemptSpy.mockRejectedValueOnce(
          new ApiError({ code: LocalProblemCode.NoReply }),
        );
        const user = userEvent.setup();
        const first = renderSheet();
        await answerFirst(user);
        await submit(user);
        expect(screen.getByRole('alert').textContent).toContain('ยังไม่ทราบผล');
        first.unmount();

        const { router } = renderSheet();
        await submit(user);

        expect(sent(1)?.attemptId).toBe(sent(0)?.attemptId);
        expect(router.state.location.pathname).toBe('/attempts/attempt-1');
      });

      it('should stay away when the learner left meanwhile', async () => {
        let resolve: (saved: typeof attempt) => void = () => {};
        submitAttemptSpy.mockReturnValueOnce(
          new Promise((onResolve) => {
            resolve = onResolve;
          }),
        );
        const user = userEvent.setup();
        const { router } = renderSheet();
        await answerFirst(user);
        await submit(user);
        expect(screen.getByRole('button', { name: 'กำลังส่ง' })).toBeDefined();

        await user.click(screen.getByRole('link', { name: 'ออกจากแบบทดสอบ' }));
        await act(async () => resolve(attempt));

        await vi.waitFor(() =>
          expect(sessionStorage.getItem(DRAFT_KEY)).toBeNull(),
        );
        expect(router.state.location.pathname).toBe('/exams');
      });

      it('should keep the answers when the session ended', async () => {
        submitAttemptSpy.mockRejectedValueOnce(
          new ApiError({ code: RefusalCode.SignedOut }),
        );
        const user = userEvent.setup();
        renderSheet();
        await answerFirst(user);

        await submit(user);

        expect(sessionStorage.getItem(DRAFT_KEY)).toContain(
          '"optionIds":["a"]',
        );
      });

      it('should open the refused question from its link', async () => {
        submitAttemptSpy.mockRejectedValueOnce(
          new ApiError({
            code: RefusalCode.AnswerUnfit,
            questionId: 'entity',
          }),
        );
        const user = userEvent.setup();
        renderSheet();
        await answerFirst(user);
        await submit(user);

        await user.click(screen.getByRole('link', { name: 'แก้คำตอบข้อที่ 1' }));

        expect(stepTitle().textContent).toBe('ข้อที่ 1 จาก 2');
        expect(isGuestChosen()).toBe(true);
      });

      it('should disable the answers while they are sent', async () => {
        submitAttemptSpy.mockReturnValueOnce(new Promise(() => {}));
        const user = userEvent.setup();
        renderSheet();
        await answerFirst(user);
        await submit(user);

        await press(user, 'กลับไปดูคำตอบ');

        expect(guest().matches(':disabled')).toBe(true);
      });

      it('should say that the changed questions did not load', async () => {
        submitAttemptSpy.mockRejectedValueOnce(
          new ApiError({ code: RefusalCode.ExamChanged }),
        );
        const user = userEvent.setup();
        renderSheet({ isReloadFailed: true });
        await answerFirst(user);

        await submit(user);

        expect(screen.getByRole('alert').textContent).toContain(
          'โหลดคำถามใหม่ไม่สำเร็จ',
        );
      });

      it('should hold sending back while questions load', async () => {
        const user = userEvent.setup();
        renderSheet({ isReloading: true });
        await answerFirst(user);
        const button = screen.getByRole('button', { name: 'กำลังโหลด' });

        await user.click(button);

        expect(button.getAttribute('aria-disabled')).toBe('true');
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(submitAttemptSpy).not.toHaveBeenCalled();
      });

      it('should load the questions again when they changed', async () => {
        submitAttemptSpy.mockRejectedValueOnce(
          new ApiError({ code: RefusalCode.ExamChanged }),
        );
        const user = userEvent.setup();
        renderSheet();
        await answerFirst(user);
        await submit(user);

        await press(user, 'โหลดคำถามใหม่');

        expect(onReloadSpy).toHaveBeenCalledOnce();
      });

      it('should move to the review of the new questions', async () => {
        const user = userEvent.setup();
        const first = renderSheet();
        await answerFirst(user);
        first.unmount();
        // As after a reload of the tab: nothing has been moved to yet.
        renderSheet({ changed: { ...exam, revision: 4 } });
        submitAttemptSpy.mockRejectedValueOnce(
          new ApiError({ code: RefusalCode.ExamChanged }),
        );
        await submit(user);

        await press(user, 'โหลดคำถามใหม่');

        expect(document.activeElement).toBe(stepTitle());
        expect(stepTitle().textContent).toBe('ตรวจคำตอบก่อนส่ง');
      });

      it('should give the focus to the question that they changed', async () => {
        let arrive: (changed: Exam) => void = () => {};
        const user = userEvent.setup();
        renderSheet({
          changed: new Promise((resolve) => {
            arrive = resolve;
          }),
        });
        submitAttemptSpy.mockRejectedValueOnce(
          new ApiError({ code: RefusalCode.ExamChanged }),
        );
        await answerFirst(user);
        await submit(user);
        await press(user, 'โหลดคำถามใหม่');
        await press(user, 'กลับไปดูคำตอบ');
        screen.getByRole('radio', { name: 'Room number' }).focus();

        await act(async () => arrive(withoutRoom));

        expect(screen.queryByRole('radio', { name: 'Room number' })).toBeNull();
        expect(document.activeElement).toBe(stepTitle());
        // What was answered is still there.
        expect(isGuestChosen()).toBe(true);
      });
    });

    describe.each([
      { code: RefusalCode.ExamClosed },
      { code: RefusalCode.NotFound },
    ])('refused with $code', ({ code }) => {
      describe('display', () => {
        it('should say that it is no longer open', async () => {
          submitAttemptSpy.mockRejectedValueOnce(new ApiError({ code }));
          const user = userEvent.setup();
          renderSheet();
          await answerFirst(user);

          await submit(user);

          expect(ClosedExamSpy.mock.lastCall?.[0]).toEqual({
            learnerId: 'learner-1',
            examId: 'design-exam',
            wasRefused: true,
          });
          expect(screen.queryByRole('heading')).toBeNull();
        });
      });
    });
  });
});
