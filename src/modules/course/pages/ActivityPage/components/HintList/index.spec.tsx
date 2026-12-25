import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  LocalProblemCode,
  RefusalCode,
  Role,
  SessionStatus,
} from 'modules/api/constants';
import SessionContext from 'modules/api/contexts/SessionContext';
import type { Hint, Session } from 'modules/api/types';
import { RequestKind } from 'modules/course/constants';
import type { ExclusiveRequest } from 'modules/course/hooks/useExclusiveRequest/types';
import type {
  HintFailure,
  UseHintOpeningParams,
  UseHintOpeningReturn,
} from 'modules/course/pages/ActivityPage/hooks/useHintOpening/types';
import type { HintListProps } from './types';

describe('<HintList />', async () => {
  const openSpy = vi.fn<UseHintOpeningReturn['open']>();
  const useHintOpeningSpy =
    vi.fn<(params: UseHintOpeningParams) => UseHintOpeningReturn>();
  vi.doMock('modules/course/pages/ActivityPage/hooks/useHintOpening', () => ({
    default: useHintOpeningSpy,
  }));

  const { default: HintList } = await import('.');

  const hints: Hint[] = [
    { id: 'first', cost: 0, text: 'ดูคำนาม' },
    { id: 'second', cost: 20 },
    { id: 'third', cost: 20 },
  ];

  const signedIn: Session = {
    status: SessionStatus.SignedIn,
    account: {
      id: 'learner-1',
      name: 'Mint',
      email: 'mint@example.com',
      role: Role.Learner,
      points: 30,
    },
  };

  const requests: ExclusiveRequest = { sendAs: vi.fn() };
  const onRefusalSpy = vi.fn();

  const list = (
    changes: Partial<HintListProps> = {},
    session: Session = signedIn,
  ) => (
    <SessionContext value={session}>
      <input aria-label="คำตอบ" />
      <HintList
        activityId="choice"
        hints={hints}
        requests={requests}
        onRefusal={onRefusalSpy}
        {...changes}
      />
    </SessionContext>
  );

  const showOpening = ({
    openedTexts = {},
    failure,
  }: {
    openedTexts?: Record<string, string>;
    failure?: HintFailure;
  } = {}) =>
    useHintOpeningSpy.mockReturnValue({ openedTexts, failure, open: openSpy });
  const button = (name: string) => screen.getByRole('button', { name });
  const changed = 'คำใบ้ของกิจกรรมนี้เปลี่ยนไป ยังไม่ได้หักแต้ม';
  const items = () =>
    screen.getAllByRole('listitem').map((item) => item.textContent);
  const stale = (hintId = 'second'): HintFailure => ({
    hintId,
    cost: 20,
    code: RefusalCode.HintChanged,
  });

  beforeEach(() => {
    showOpening();
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should open the hints of the activity', () => {
        render(list());

        expect(useHintOpeningSpy.mock.lastCall?.[0]).toEqual({
          activityId: 'choice',
          requests,
          onRefusal: onRefusalSpy,
        });
      });

      it('should list the hints in order, offering only the next', () => {
        render(list());

        expect(screen.getByRole('region', { name: 'คำใบ้' })).toBeDefined();
        expect(items()).toEqual([
          'คำใบ้ที่ 1ดูคำนาม',
          expect.stringContaining('เปิดคำใบ้ที่ 2'),
          expect.stringContaining('ต้องเปิดคำใบ้ที่ 2 ก่อน'),
        ]);
        expect(document.activeElement).toBe(document.body);
      });
    });

    describe('event', () => {
      it('should open the hint at the cost shown', async () => {
        const user = userEvent.setup();
        render(list());

        await user.click(button('เปิดคำใบ้ที่ 2'));
        await user.click(button('ใช้ 20 แต้มเปิดคำใบ้'));

        expect(openSpy).toHaveBeenCalledExactlyOnceWith({
          id: 'second',
          cost: 20,
        });
      });
    });
  });

  describe('hint was opened here', () => {
    describe('display', () => {
      it('should show its text, go there and offer the one after', () => {
        const { rerender } = render(list());

        showOpening({ openedTexts: { second: 'ห้องมีหมายเลข' } });
        rerender(list());

        expect(document.activeElement?.textContent).toBe('คำใบ้ที่ 2ห้องมีหมายเลข');
        expect(button('เปิดคำใบ้ที่ 3')).toBeDefined();
      });
    });
  });

  describe('activity has no hints', () => {
    describe('display', () => {
      it('should show nothing', () => {
        render(list({ hints: [] }));

        expect(screen.queryByRole('region')).toBeNull();
      });
    });
  });

  describe('nobody is signed in', () => {
    describe('display', () => {
      it('should show nothing, rather than points it does not know', () => {
        render(
          list({}, { status: SessionStatus.SignedOut, wasDeliberate: false }),
        );

        expect(screen.queryByRole('region')).toBeNull();
      });
    });
  });

  describe('request goes unanswered', () => {
    describe('display', () => {
      it('should offer to try that hint again', () => {
        showOpening({
          failure: {
            hintId: 'second',
            cost: 20,
            code: LocalProblemCode.NoReply,
          },
        });

        render(list());

        expect(button('ลองเปิดคำใบ้ที่ 2 อีกครั้ง')).toBeDefined();
      });
    });
  });

  describe('another hint than the failed one is next', () => {
    describe('event', () => {
      it('should ask about its points before opening', async () => {
        showOpening({
          failure: {
            hintId: 'second',
            cost: 20,
            code: LocalProblemCode.NoReply,
          },
          openedTexts: { second: 'ห้องมีหมายเลข' },
        });
        render(list());

        await userEvent.setup().click(button('เปิดคำใบ้ที่ 3'));

        expect(
          screen.getByRole('dialog', { name: 'เปิดคำใบ้ที่ 3' }),
        ).toBeDefined();
        expect(openSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('cost changes after an unanswered try', () => {
    describe('event', () => {
      it('should ask again, with the new cost', async () => {
        showOpening({
          failure: {
            hintId: 'second',
            cost: 20,
            code: LocalProblemCode.NoReply,
          },
        });
        render(
          list({ hints: [...hints.slice(0, 1), { id: 'second', cost: 25 }] }),
        );

        await userEvent.setup().click(button('เปิดคำใบ้ที่ 2'));

        expect(
          screen.getByRole('dialog', { name: 'เปิดคำใบ้ที่ 2' }).textContent,
        ).toContain('ใช้ 25 แต้ม เมื่อเปิดแล้วจะเหลือ 5 แต้ม');
        expect(openSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('a request is under way', () => {
    describe('display', () => {
      it('should say that the hint is being opened', () => {
        render(
          list({ requests: { ...requests, pendingKind: RequestKind.Hint } }),
        );

        expect(button('กำลังเปิด').getAttribute('aria-disabled')).toBe('true');
      });
    });
  });

  describe('hints were changed meanwhile', () => {
    describe('display', () => {
      it.each([
        RefusalCode.HintChanged,
        RefusalCode.HintOutOfOrder,
        RefusalCode.NotFound,
      ])('should say that nothing was spent after %s', (code) => {
        const { rerender } = render(list());
        button('เปิดคำใบ้ที่ 2').focus();

        showOpening({ failure: { hintId: 'second', cost: 20, code } });
        rerender(list());

        const alert = screen.getByRole('alert');
        expect(alert.textContent).toBe(changed);
        expect(document.activeElement).toBe(alert);
        expect(button('เปิดคำใบ้ที่ 2')).toBeDefined();
      });

      it('should say so when no hint is left', () => {
        showOpening({ failure: stale() });

        render(list({ hints: [] }));

        expect(screen.getByRole('alert').textContent).toBe(changed);
      });
    });
  });

  describe('learner has moved on before the hints change', () => {
    describe('display', () => {
      it.each([
        ['the exercise', () => screen.getByRole('textbox')],
        [
          'another hint',
          () => screen.getByText('ดูคำนาม').closest('[tabindex]'),
        ],
      ])('should announce it and leave the focus in %s', (_name, find) => {
        const { rerender } = render(list());
        const movedTo = find() as HTMLElement;
        movedTo.focus();

        showOpening({ failure: stale() });
        rerender(list());

        expect(screen.getByRole('alert').textContent).toBe(changed);
        expect(document.activeElement).toBe(movedTo);
      });
    });
  });
});
