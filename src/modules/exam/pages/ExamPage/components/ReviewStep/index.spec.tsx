import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  ExamKind,
  ExerciseKind,
  LocalProblemCode,
  RefusalCode,
} from 'modules/api/constants';
import { AnswerStatus } from 'modules/exercise/constants';
import type { CheckedQuestion } from 'modules/exam/utils/checkQuestions/types';
import type { ReviewStepProps } from './types';

describe('<ReviewStep />', async () => {
  const { default: ReviewStep } = await import('.');

  const onOpenQuestionSpy = vi.fn();
  const onSubmitSpy = vi.fn();
  const onReloadSpy = vi.fn();

  const checked = (
    number: number,
    status: AnswerStatus,
    message = 'ยังไม่ได้เลือก',
  ): CheckedQuestion => ({
    question: {
      id: `q${number}`,
      story: '',
      prompt: '',
      exercise: { kind: ExerciseKind.Grouping, groups: [], items: [] },
    },
    number,
    answer: { kind: ExerciseKind.Grouping, items: [] },
    status,
    problem:
      status === AnswerStatus.Complete ? undefined : { control: '', message },
  });
  const complete = [checked(1, AnswerStatus.Complete)];
  const partial = [...complete, checked(2, AnswerStatus.Partial)];
  const refused = [
    ...partial,
    checked(3, AnswerStatus.Unfit, 'มีตาราง guest ซ้ำ'),
  ];

  const view = (props: Partial<ReviewStepProps> = {}) => (
    <ReviewStep
      checked={complete}
      kind={ExamKind.Topic}
      isSending={false}
      shouldFocus={false}
      isReloadFailed={false}
      isReloading={false}
      onOpenQuestion={onOpenQuestionSpy}
      onSubmit={onSubmitSpy}
      onReload={onReloadSpy}
      {...props}
    />
  );
  const press = (name: string) =>
    userEvent.click(screen.getByRole('button', { name }));
  const dialog = () => screen.queryByRole('dialog');
  const confirm = () =>
    userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'ยืนยันส่ง',
      }),
    );

  const ONCE = 'แบบทดสอบก่อนเรียนทำได้ครั้งเดียว ส่งแล้วจะแก้หรือทำใหม่ไม่ได้';

  describe('every answer is complete', () => {
    describe('display', () => {
      it('should say so without a list or an orange button', () => {
        render(view());

        expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(
          'ตรวจคำตอบก่อนส่ง',
        );
        expect(screen.getByText('ตอบครบทุกข้อแล้ว')).toBeDefined();
        expect(screen.queryByRole('link')).toBeNull();
        expect(screen.queryByText(ONCE)).toBeNull();
        expect(
          screen.getByRole('button', { name: 'ส่งแบบทดสอบ' }).className,
        ).toContain('main');
      });
    });

    describe('event', () => {
      it('should submit without asking', async () => {
        render(view());

        await press('ส่งแบบทดสอบ');

        expect(onSubmitSpy).toHaveBeenCalledOnce();
        expect(dialog()).toBeNull();
      });

      it('should lead back to the first question', async () => {
        render(view());

        await press('กลับไปดูคำตอบ');

        expect(onOpenQuestionSpy).toHaveBeenCalledExactlyOnceWith('q1');
      });
    });
  });

  describe('some answers are not complete', () => {
    describe('event', () => {
      it('should list them and ask before submitting', async () => {
        render(view({ checked: partial }));
        expect(screen.getAllByRole('link')).toHaveLength(1);

        await press('ส่งแบบทดสอบ');
        expect(onSubmitSpy).not.toHaveBeenCalled();
        expect(dialog()?.textContent).toContain(
          'ยังตอบไม่ครบ 1 ข้อ ข้อที่ตอบไม่ครบจะนับว่าผิด',
        );
        await confirm();

        expect(onSubmitSpy).toHaveBeenCalledOnce();
        expect(dialog()).toBeNull();
      });

      it('should submit nothing when the learner closes the question', async () => {
        render(view({ checked: partial }));

        await press('ส่งแบบทดสอบ');
        await press('ปิด');

        expect(dialog()).toBeNull();
        expect(onSubmitSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('exam is the placement test', () => {
    describe('event', () => {
      it('should always ask, and say that it can be taken once', async () => {
        render(view({ kind: ExamKind.Placement }));
        expect(screen.getByText(ONCE)).toBeDefined();

        await press('ส่งแบบทดสอบ');

        expect(dialog()?.textContent).toContain(ONCE);
        expect(dialog()?.textContent).not.toContain('ยังตอบไม่ครบ');
        expect(onSubmitSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('an answer would be refused', () => {
    describe('event', () => {
      it('should send nothing and move to that question', async () => {
        render(view({ checked: refused }));
        expect(screen.queryByRole('alert')).toBeNull();

        await press('ส่งแบบทดสอบ');

        expect(screen.getByRole('alert').textContent).toBe(
          'ยังส่งไม่ได้ แก้คำตอบข้อที่ 3 ก่อน',
        );
        expect(document.activeElement).toBe(
          screen.getByRole('link', { name: /ข้อที่ 3/ }),
        );
        expect(dialog()).toBeNull();
        expect(onSubmitSpy).not.toHaveBeenCalled();
      });

      it('should not send again either', async () => {
        render(
          view({
            checked: refused,
            problem: { code: LocalProblemCode.NoReply },
          }),
        );

        await press('ลองอีกครั้ง');

        expect(screen.getByText('ยังส่งไม่ได้ แก้คำตอบข้อที่ 3 ก่อน')).toBeDefined();
        expect(onSubmitSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('sending failed', () => {
    const problem = { code: LocalProblemCode.NoReply };
    const changed = { code: RefusalCode.ExamChanged };

    describe('display', () => {
      it('should say why, with both ways of sending at work', () => {
        render(view({ problem, isSending: true }));

        expect(screen.getByRole('alert').textContent).toContain('ยังไม่ทราบผล');
        expect(
          screen.getByRole('button', { name: 'กำลังลองอีกครั้ง' }),
        ).toBeDefined();
        expect(screen.getByRole('button', { name: 'กำลังส่ง' })).toBeDefined();
      });

      it('should show the loading of the changed questions', () => {
        render(view({ problem: changed, isReloading: true }));

        // The button that sends and the one that loads.
        expect(
          screen.getAllByRole('button', { name: 'กำลังโหลด' }),
        ).toHaveLength(2);
      });

      it('should say that the changed questions could not be loaded', () => {
        render(view({ problem: changed, isReloadFailed: true }));

        expect(screen.getByRole('alert').textContent).toContain(
          'โหลดคำถามใหม่ไม่สำเร็จ',
        );
      });
    });

    describe('event', () => {
      it('should send again without asking, and keep the focus', async () => {
        // The placement test is asked about before the first sending.
        render(view({ problem, kind: ExamKind.Placement }));

        await press('ลองอีกครั้ง');

        expect(onSubmitSpy).toHaveBeenCalledOnce();
        expect(dialog()).toBeNull();
        expect(document.activeElement).toBe(
          screen.getByRole('button', { name: 'ลองอีกครั้ง' }),
        );
      });

      it('should load the changed questions', async () => {
        render(view({ problem: changed }));

        await press('โหลดคำถามใหม่');

        expect(onReloadSpy).toHaveBeenCalledOnce();
      });

      it('should open a refused question, also a complete one', async () => {
        render(
          view({
            problem: { code: RefusalCode.AnswerUnfit, questionId: 'q1' },
          }),
        );

        await userEvent.click(
          screen.getByRole('link', { name: 'แก้คำตอบข้อที่ 1' }),
        );

        expect(onOpenQuestionSpy).toHaveBeenCalledExactlyOnceWith('q1');
      });
    });
  });

  describe('the changed questions are loading', () => {
    describe('event', () => {
      it('should hold sending back and say that it is working', async () => {
        render(view({ isReloading: true }));
        const button = screen.getByRole('button', { name: 'กำลังโหลด' });

        await userEvent.click(button);

        expect(button.getAttribute('aria-disabled')).toBe('true');
        expect(onSubmitSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('exam is being sent', () => {
    describe('display', () => {
      it('should say that it is working', () => {
        render(view({ isSending: true }));

        expect(
          screen
            .getByRole('button', { name: 'กำลังส่ง' })
            .getAttribute('aria-disabled'),
        ).toBe('true');
      });
    });
  });

  describe('the page opened here', () => {
    describe('display', () => {
      it('should leave the focus where it was', () => {
        render(view());

        expect(document.activeElement).toBe(document.body);
      });
    });
  });

  describe('learner moved here', () => {
    describe('display', () => {
      it('should move the focus to the title of the review', () => {
        render(view({ shouldFocus: true }));

        expect(document.activeElement).toBe(
          screen.getByRole('heading', { level: 2 }),
        );
      });
    });
  });
});
