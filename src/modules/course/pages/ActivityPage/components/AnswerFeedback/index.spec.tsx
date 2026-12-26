import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { LocalProblemCode, RefusalCode } from 'modules/api/constants';
import { FeedbackKind } from 'modules/course/pages/ActivityPage/constants';
import type { Feedback } from 'modules/course/pages/ActivityPage/types';

describe('<AnswerFeedback />', async () => {
  const { default: AnswerFeedback } = await import('.');

  const formRef = createRef<HTMLDivElement>();
  const view = (feedback?: Feedback) => (
    <MemoryRouter>
      <input aria-label="ที่อื่น" />
      <div ref={formRef}>
        <button type="button">ส่งคำตอบ</button>
        <AnswerFeedback
          feedback={feedback}
          formRef={formRef}
          lessonId="hotel"
          diagramActivityId="draw"
        />
      </div>
    </MemoryRouter>
  );

  /** Shows the feedback after the button was pressed, as a page does. */
  const announce = (feedback: Feedback) => {
    const { rerender } = render(view());
    screen.getByRole('button').focus();
    rerender(view(feedback));
    return screen.getByRole('status');
  };

  describe('nothing was sent', () => {
    describe('display', () => {
      it('should have an empty region ready to announce', () => {
        render(view());

        expect(screen.getByRole('status').textContent).toBe('');
      });
    });
  });

  describe('answer is wrong', () => {
    describe('display', () => {
      it('should say so and leave the focus where it is', () => {
        const region = announce({ kind: FeedbackKind.Wrong });

        expect(region.textContent).toBe('ยังไม่ถูก ลองแก้แล้วส่งใหม่ได้ ไม่เสียแต้ม');
        expect(document.activeElement).toBe(screen.getByRole('button'));
      });
    });
  });

  describe('answer is right', () => {
    describe('display', () => {
      it.each([
        [20, 'ถูกต้อง ได้ 20 แต้ม'],
        [0, 'ถูกต้อง กิจกรรมนี้ให้แต้มไปแล้ว'],
      ])(
        'should report %i points and move to the result',
        (pointsEarned, message) => {
          const region = announce({ kind: FeedbackKind.Right, pointsEarned });

          expect(region.textContent).toBe(message);
          expect(document.activeElement?.textContent).toBe(message);
          expect(region.contains(document.activeElement)).toBe(true);
        },
      );

      it('should leave a person who moved on where they are', () => {
        const { rerender } = render(view());
        screen.getByRole('textbox').focus();

        rerender(view({ kind: FeedbackKind.Right, pointsEarned: 20 }));

        expect(document.activeElement).toBe(screen.getByRole('textbox'));
      });
    });
  });

  describe('answer is incomplete', () => {
    describe('display', () => {
      it('should name every part', () => {
        announce({
          kind: FeedbackKind.Incomplete,
          problems: [
            { control: 'item-0', message: 'ยังไม่ได้เลือกข้อแรก' },
            { control: 'item-1', message: 'ยังไม่ได้เลือกข้อสอง' },
          ],
        });

        expect(
          screen.getAllByRole('listitem').map((item) => item.textContent),
        ).toEqual(['ยังไม่ได้เลือกข้อแรก', 'ยังไม่ได้เลือกข้อสอง']);
      });
    });
  });

  describe('answer was not graded', () => {
    describe('display', () => {
      it.each([
        [LocalProblemCode.NoReply, 'คำตอบอาจไปไม่ถึงระบบ'],
        [LocalProblemCode.ReplyUnreadable, 'ส่งอีกครั้งได้อย่างปลอดภัย'],
        [RefusalCode.Unexpected, 'คำตอบอาจไปไม่ถึงระบบ'],
        [RefusalCode.SignedOut, 'คำตอบอาจไปไม่ถึงระบบ'],
        [RefusalCode.AnswerUnfit, 'แบบฝึกหัดนี้ถูกแก้ไข'],
        [RefusalCode.NotFound, 'แบบฝึกหัดนี้ถูกแก้ไข'],
        [RefusalCode.SubmissionGone, 'แผนภาพที่ตรวจไม่มีแล้ว'],
      ])('should explain %s', (code, message) => {
        const region = announce({ kind: FeedbackKind.Refused, code });

        expect(region.textContent).toContain(message);
        expect(screen.queryByRole('link')).toBeNull();
      });
    });
  });

  describe('review is closed', () => {
    describe('display', () => {
      it('should lead to the own diagram', () => {
        announce({
          kind: FeedbackKind.Refused,
          code: RefusalCode.ReviewClosed,
        });

        expect(
          screen
            .getByRole('link', { name: 'ไปทำกิจกรรมแผนภาพ' })
            .getAttribute('href'),
        ).toBe('/lessons/hotel/activities/draw');
      });
    });
  });
});
