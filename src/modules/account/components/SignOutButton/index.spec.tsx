import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { UseRequestReturn } from 'modules/api/hooks/useRequest/types';
import { LocalProblemCode } from 'modules/api/constants';

describe('<SignOutButton />', async () => {
  const sendSpy = vi.fn<UseRequestReturn['send']>();
  const useRequestSpy = vi.fn<() => UseRequestReturn>();
  const signOutSpy = vi.fn();

  vi.doMock('modules/api/hooks/useRequest', () => ({
    default: useRequestSpy,
  }));
  vi.doMock('modules/api/services/signOut', () => ({ default: signOutSpy }));

  const { default: SignOutButton } = await import('.');

  const button = () => screen.getByRole('button', { name: 'ออกจากระบบ' });

  beforeEach(() => {
    sendSpy.mockImplementation(async (request) => {
      await request();
      return undefined;
    });
    useRequestSpy.mockReturnValue({ isSending: false, send: sendSpy });
  });

  describe('normal behavior', () => {
    describe('event', () => {
      it('should call signOut() when click the button', async () => {
        const user = userEvent.setup();
        render(<SignOutButton />);

        await user.click(button());

        expect(signOutSpy).toHaveBeenCalledOnce();
        expect(screen.queryByRole('alert')).toBeNull();
      });
    });
  });

  describe('request is on its way', () => {
    describe('display', () => {
      it('should say on the button that it is working', () => {
        useRequestSpy.mockReturnValue({ isSending: true, send: sendSpy });

        render(<SignOutButton />);

        expect(
          screen.getByRole('button', { name: 'กำลังออกจากระบบ' }),
        ).toBeDefined();
      });
    });
  });

  describe('server does not confirm', () => {
    describe('event', () => {
      it('should say that the person may still be signed in and try again', async () => {
        useRequestSpy.mockReturnValue({
          isSending: false,
          problem: { code: LocalProblemCode.NoReply },
          send: sendSpy,
        });
        const user = userEvent.setup();
        render(<SignOutButton />);

        expect(screen.getByRole('alert').textContent).toContain(
          'ออกจากระบบไม่สำเร็จ คุณอาจยังอยู่ในระบบ',
        );
        const scrollSpy = vi.spyOn(button(), 'scrollIntoView');
        await user.click(screen.getByRole('button', { name: 'ลองอีกครั้ง' }));

        expect(signOutSpy).toHaveBeenCalledOnce();
        expect(document.activeElement).toBe(button());
        expect(scrollSpy).toHaveBeenCalledOnce();
      });
    });
  });
});
