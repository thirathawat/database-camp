import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { LocalProblemCode, RefusalCode } from 'modules/api/constants';
import { RequestKind } from 'modules/course/constants';
import type { ClosedHintProps } from './types';

describe('<ClosedHint />', async () => {
  const { default: ClosedHint } = await import('.');

  const onOpenSpy = vi.fn();

  const renderHint = (props: Partial<ClosedHintProps> = {}) =>
    render(
      <ClosedHint
        number={2}
        cost={20}
        points={30}
        onOpen={onOpenSpy}
        {...props}
      />,
    );

  const open = () => screen.getByRole('button', { name: 'เปิดคำใบ้ที่ 2' });

  describe('normal behavior', () => {
    describe('event', () => {
      it('should name the cost and what is left before spending', async () => {
        const user = userEvent.setup();
        renderHint();

        await user.click(open());

        expect(
          screen.getByRole('dialog', { name: 'เปิดคำใบ้ที่ 2' }).textContent,
        ).toContain('ใช้ 20 แต้ม เมื่อเปิดแล้วจะเหลือ 10 แต้ม');
        expect(onOpenSpy).not.toHaveBeenCalled();
      });

      it('should open once the learner agrees', async () => {
        const user = userEvent.setup();
        renderHint();
        await user.click(open());

        await user.click(
          screen.getByRole('button', { name: 'ใช้ 20 แต้มเปิดคำใบ้' }),
        );

        expect(onOpenSpy).toHaveBeenCalledOnce();
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(document.activeElement).toBe(open());
      });

      it('should spend nothing when the question is closed', async () => {
        const user = userEvent.setup();
        renderHint();
        await user.click(open());

        await user.click(screen.getByRole('button', { name: 'ปิด' }));

        expect(screen.queryByRole('dialog')).toBeNull();
        expect(onOpenSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('cost changes while the question is open', () => {
    describe('event', () => {
      it.each([25, 40, 0])(
        'should close the question when the cost becomes %i',
        async (cost) => {
          const user = userEvent.setup();
          const view = (shown: number) => (
            <ClosedHint
              number={2}
              cost={shown}
              points={30}
              onOpen={onOpenSpy}
            />
          );
          const { rerender } = render(view(20));
          await user.click(open());

          rerender(view(cost));
          expect(screen.queryByRole('dialog')).toBeNull();
          rerender(view(20));

          expect(screen.queryByRole('dialog')).toBeNull();
          expect(onOpenSpy).not.toHaveBeenCalled();
        },
      );

      it('should ask with the new cost when opened again', async () => {
        const user = userEvent.setup();
        const { rerender } = renderHint();
        await user.click(open());
        rerender(
          <ClosedHint number={2} cost={25} points={30} onOpen={onOpenSpy} />,
        );

        expect(screen.queryByRole('dialog')).toBeNull();
        await user.click(open());

        expect(screen.getByRole('dialog').textContent).toContain(
          'ใช้ 25 แต้ม เมื่อเปิดแล้วจะเหลือ 5 แต้ม',
        );
      });
    });
  });

  describe('hint is free', () => {
    describe('event', () => {
      it('should open without a question', async () => {
        const user = userEvent.setup();
        const { container } = renderHint({ cost: 0, points: 0 });

        await user.click(open());

        expect(container.textContent).toContain('เปิดได้โดยไม่ใช้แต้ม');
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(onOpenSpy).toHaveBeenCalledOnce();
      });
    });
  });

  describe('learner cannot afford the hint', () => {
    describe('display', () => {
      it('should name the cost and the points, and offer nothing', () => {
        const { container } = renderHint({ points: 10 });

        expect(container.textContent).toContain('ใช้ 20 แต้ม ตอนนี้มี 10 แต้ม');
        expect(container.textContent).toContain('แต้มไม่พอ');
        expect(screen.queryByRole('button')).toBeNull();
        expect(screen.queryByRole('alert')).toBeNull();
      });
    });
  });

  describe('another hint is being opened elsewhere', () => {
    describe('display', () => {
      it('should say there is not enough for one it cannot afford', () => {
        const { container } = renderHint({
          points: 10,
          pendingKind: RequestKind.Hint,
        });

        expect(container.textContent).toContain('แต้มไม่พอ');
        expect(screen.queryByRole('button')).toBeNull();
      });
    });
  });

  describe('server refuses the cost', () => {
    describe('display', () => {
      it('should say that nothing was spent, and go there', () => {
        renderHint({
          points: 10,
          failureCode: RefusalCode.HintUnaffordable,
        });

        const alert = screen.getByRole('alert');
        expect(alert.textContent).toBe('แต้มไม่พอ จึงยังไม่ได้หักแต้ม');
        expect(document.activeElement).toBe(alert);
      });
    });
  });

  describe('learner has moved on before the refusal', () => {
    describe('display', () => {
      it('should announce it and leave the focus', () => {
        const view = (failureCode?: RefusalCode) => (
          <>
            <input aria-label="คำตอบ" />
            <ClosedHint
              number={2}
              cost={20}
              points={10}
              onOpen={onOpenSpy}
              failureCode={failureCode}
            />
          </>
        );
        const { rerender } = render(view());
        screen.getByRole('textbox').focus();

        rerender(view(RefusalCode.HintUnaffordable));

        expect(screen.getByRole('alert').textContent).toBe(
          'แต้มไม่พอ จึงยังไม่ได้หักแต้ม',
        );
        expect(document.activeElement).toBe(screen.getByRole('textbox'));
      });
    });
  });

  describe('points cover the hint after the refusal', () => {
    describe('display', () => {
      it('should offer the hint and stop saying there is not enough', () => {
        const props = {
          number: 2,
          cost: 20,
          onOpen: onOpenSpy,
          failureCode: RefusalCode.HintUnaffordable,
        };
        const { rerender, container } = render(
          <ClosedHint {...props} points={10} />,
        );

        rerender(<ClosedHint {...props} points={40} />);

        expect(open()).toBeDefined();
        expect(container.textContent).not.toContain('แต้มไม่พอ');
        expect(screen.queryByRole('alert')).toBeNull();
      });
    });
  });

  describe('request goes unanswered', () => {
    describe('event', () => {
      it.each([30, 10])(
        'should try again without asking, with %i points',
        async (points) => {
          const user = userEvent.setup();
          renderHint({ points, failureCode: LocalProblemCode.NoReply });

          await user.click(
            screen.getByRole('button', {
              name: 'ลองเปิดคำใบ้ที่ 2 อีกครั้ง',
            }),
          );

          expect(screen.getByRole('alert').textContent).toBe(
            'เปิดคำใบ้ไม่สำเร็จ ลองอีกครั้งได้ ระบบไม่หักแต้มซ้ำ',
          );
          expect(screen.queryByRole('dialog')).toBeNull();
          expect(onOpenSpy).toHaveBeenCalledOnce();
        },
      );
    });
  });

  describe('a request is under way', () => {
    describe('event', () => {
      it.each([
        [RequestKind.Hint, 'กำลังเปิด'],
        [RequestKind.Answer, 'รอส่งคำตอบ'],
      ])(
        'should say it is waiting during the %s',
        async (pendingKind, name) => {
          const user = userEvent.setup();
          renderHint({ pendingKind });

          const waiting = screen.getByRole('button', { name });
          await user.click(waiting);

          expect(waiting.getAttribute('aria-disabled')).toBe('true');
          expect(screen.queryByRole('dialog')).toBeNull();
          expect(onOpenSpy).not.toHaveBeenCalled();
        },
      );
    });
  });
});
