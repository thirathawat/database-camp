import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ExamKind } from 'modules/api/constants';

describe('<SubmitConfirmation />', async () => {
  const { default: SubmitConfirmation } = await import('.');

  const onConfirmSpy = vi.fn();
  const onCloseSpy = vi.fn();
  const renderDialog = (kind: ExamKind, incompleteCount: number) =>
    render(
      <SubmitConfirmation
        kind={kind}
        incompleteCount={incompleteCount}
        onConfirm={onConfirmSpy}
        onClose={onCloseSpy}
      />,
    );
  const text = () =>
    screen.getByRole('dialog', { name: 'ส่งแบบทดสอบเลยไหม' }).textContent;

  describe('some answers are not complete', () => {
    describe('display', () => {
      it('should count them', () => {
        renderDialog(ExamKind.Topic, 2);

        expect(text()).toContain('ยังตอบไม่ครบ 2 ข้อ ข้อที่ตอบไม่ครบจะนับว่าผิด');
        expect(text()).not.toContain('ทำได้ครั้งเดียว');
      });
    });
  });

  describe('exam is the placement test', () => {
    describe('display', () => {
      it('should say that it can be taken once', () => {
        renderDialog(ExamKind.Placement, 0);

        expect(text()).toContain(
          'แบบทดสอบก่อนเรียนทำได้ครั้งเดียว ส่งแล้วจะแก้หรือทำใหม่ไม่ได้',
        );
        expect(text()).not.toContain('ยังตอบไม่ครบ');
      });
    });
  });

  describe('normal behavior', () => {
    describe('event', () => {
      it('should report the choice', async () => {
        renderDialog(ExamKind.Placement, 0);

        await userEvent.click(screen.getByRole('button', { name: 'ยืนยันส่ง' }));
        await userEvent.click(screen.getByRole('button', { name: 'ปิด' }));

        expect(onConfirmSpy).toHaveBeenCalledOnce();
        expect(onCloseSpy).toHaveBeenCalledOnce();
      });
    });
  });
});
