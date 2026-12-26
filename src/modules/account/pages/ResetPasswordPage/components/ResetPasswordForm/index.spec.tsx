import { useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { UseRequestReturn } from 'modules/api/hooks/useRequest/types';
import { LocalProblemCode, RefusalCode } from 'modules/api/constants';
import getDescriptions from 'testUtils/getDescriptions';

describe('<ResetPasswordForm />', async () => {
  const sendSpy = vi.fn<UseRequestReturn['send']>();
  const useRequestSpy = vi.fn<() => UseRequestReturn>();
  const resetPasswordSpy = vi.fn();

  vi.doMock('modules/api/hooks/useRequest', () => ({
    default: useRequestSpy,
  }));
  vi.doMock('modules/api/services/resetPassword', () => ({
    default: resetPasswordSpy,
  }));
  vi.doMock(
    'modules/account/pages/ResetPasswordPage/components/WayToSignIn',
    () => ({ default: () => <p>ทางเข้าสู่ระบบ</p> }),
  );

  const { default: ResetPasswordForm } = await import('.');

  const renderForm = () => {
    const router = createMemoryRouter(
      [
        {
          path: '/reset-password',
          element: <ResetPasswordForm token="TOKEN-1" />,
        },
        { path: '*', element: <p>ที่อื่น</p> },
      ],
      { initialEntries: ['/', '/reset-password#TOKEN-1'] },
    );
    render(<RouterProvider router={router} />);
    return router;
  };

  const field = () => screen.getByLabelText<HTMLInputElement>('รหัสผ่านใหม่');
  const submit = () => screen.getByRole('button', { name: 'ตั้งรหัสผ่านใหม่' });
  const wayToSignIn = () => screen.queryByText('ทางเข้าสู่ระบบ');
  const fillIn = (
    user: ReturnType<typeof userEvent.setup>,
    password = 'battery staple',
  ) => user.type(field(), password);

  const refuse = (code: RefusalCode | LocalProblemCode) => {
    useRequestSpy.mockReturnValue({
      isSending: false,
      problem: { code },
      send: sendSpy,
    });
    sendSpy.mockImplementation(async (request) => {
      await request();
      return { code };
    });
  };

  beforeEach(() => {
    sendSpy.mockImplementation(async (request) => {
      await request();
      return undefined;
    });
    useRequestSpy.mockReturnValue({ isSending: false, send: sendSpy });
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should ask for a new password with the rule in view', () => {
        renderForm();

        expect(field().getAttribute('type')).toBe('password');
        expect(field().getAttribute('autocomplete')).toBe('new-password');
        expect(getDescriptions(field())).toEqual([
          'อย่างน้อย 8 ตัวอักษร และไม่เกิน 72 ไบต์ (อักษรไทยตัวละ 3 ไบต์)',
        ]);
        expect(submit().getAttribute('type')).toBe('submit');
        expect(screen.queryByRole('alert')).toBeNull();
        expect(wayToSignIn()).toBeNull();
      });
    });

    describe('event', () => {
      it('should keep the browser from loading the page again', () => {
        renderForm();
        const form = submit().closest('form') as HTMLFormElement;

        expect(fireEvent.submit(form)).toBe(false);
      });

      it('should call resetPassword() with the token and the password when submit', async () => {
        const user = userEvent.setup();
        renderForm();
        await fillIn(user);

        await user.click(submit());

        expect(resetPasswordSpy).toHaveBeenCalledExactlyOnceWith({
          token: 'TOKEN-1',
          password: 'battery staple',
        });
      });

      it('should replace the address of the link with the course once set', async () => {
        const user = userEvent.setup();
        const router = renderForm();
        await fillIn(user);

        await user.click(submit());

        expect(router.state.location.pathname).toBe('/course');
        expect(router.state.historyAction).toBe('REPLACE');
        await act(() => router.navigate(-1));
        expect(router.state.location.pathname).toBe('/');
      });

      it('should leave a person who moved on meanwhile where they are', async () => {
        let replyWithSuccess = () => {};
        sendSpy.mockReturnValue(
          new Promise((resolve) => {
            replyWithSuccess = () => resolve(undefined);
          }),
        );
        const user = userEvent.setup();
        const router = renderForm();
        await fillIn(user);
        await user.click(submit());
        await act(() => router.navigate('/leaderboard'));

        await act(async () => replyWithSuccess());

        expect(router.state.location.pathname).toBe('/leaderboard');
      });
    });
  });

  describe('password breaks the rule', () => {
    describe('event', () => {
      it.each([
        ['short77', 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร'],
        ['ก'.repeat(25), 'รหัสผ่านต้องไม่เกิน 72 ไบต์'],
      ])(
        'should say what is wrong with %s, go to it and send nothing',
        async (password, mistake) => {
          const user = userEvent.setup();
          renderForm();
          await fillIn(user, password);

          await user.click(submit());

          expect(getDescriptions(field())).toContain(mistake);
          expect(document.activeElement).toBe(field());
          expect(sendSpy).not.toHaveBeenCalled();
        },
      );
    });
  });

  describe('request is on its way', () => {
    beforeEach(() => {
      useRequestSpy.mockReturnValue({ isSending: true, send: sendSpy });
    });

    describe('display', () => {
      it('should say on the button that it is working', () => {
        renderForm();

        expect(
          screen.getByRole('button', { name: 'กำลังตั้งรหัสผ่าน' }),
        ).toBeDefined();
      });
    });

    describe('event', () => {
      it('should keep the password as it was sent', async () => {
        const user = userEvent.setup();
        renderForm();

        await fillIn(user, 'a');

        expect(field().value).toBe('');
        expect(field().readOnly).toBe(true);
      });
    });
  });

  describe('server refuses the password', () => {
    beforeEach(() => refuse(RefusalCode.PasswordInvalid));

    describe('display', () => {
      it('should say so beside the field and go to it', () => {
        renderForm();

        expect(getDescriptions(field())).toContain('รหัสผ่านนี้ไม่ตรงตามกติกา');
        expect(document.activeElement).toBe(field());
        expect(screen.queryByRole('alert')).toBeNull();
        expect(wayToSignIn()).toBeNull();
      });
    });

    describe('event', () => {
      it('should drop what was said once the password changes', async () => {
        const user = userEvent.setup();
        renderForm();

        await user.type(field(), 'a');

        expect(getDescriptions(field())).not.toContain('รหัสผ่านนี้ไม่ตรงตามกติกา');
      });

      it('should stay on the page', async () => {
        const user = userEvent.setup();
        const router = renderForm();
        await fillIn(user);

        await user.click(submit());

        expect(router.state.location.pathname).toBe('/reset-password');
        expect(field().value).toBe('battery staple');
      });
    });
  });

  describe('server refuses the link', () => {
    beforeEach(() => refuse(RefusalCode.ResetLinkInvalid));

    describe('display', () => {
      it('should say what to do in place of the form and go there', () => {
        renderForm();

        const report = screen.getByRole('alert');
        expect([...report.children].map((line) => line.textContent)).toEqual([
          'ลิงก์นี้ใช้ไม่ได้ อาจใช้ไปแล้วหรือหมดอายุ ขอลิงก์ใหม่จากผู้ดูแลเว็บไซต์',
          'ถ้าเพิ่งตั้งรหัสผ่านใหม่ด้วยลิงก์นี้ ลองเข้าสู่ระบบด้วยรหัสผ่านใหม่ก่อน',
        ]);
        expect(document.activeElement).toBe(report);
        expect(screen.queryByLabelText('รหัสผ่านใหม่')).toBeNull();
        expect(screen.queryByRole('button')).toBeNull();
        expect(wayToSignIn()).not.toBeNull();
      });
    });
  });

  describe.each`
    code
    ${LocalProblemCode.NoReply}
    ${LocalProblemCode.ReplyUnreadable}
    ${RefusalCode.Unexpected}
  `('outcome is unknown after $code', ({ code }) => {
    beforeEach(() => refuse(code));

    describe('display', () => {
      it('should say that the password may be changed and show the way to sign in', () => {
        renderForm();

        expect(screen.getByRole('alert').textContent).toContain(
          'ยังไม่รู้ว่าตั้งรหัสผ่านใหม่สำเร็จหรือไม่ ลองเข้าสู่ระบบด้วยรหัสผ่านใหม่ หรือกดลองอีกครั้ง',
        );
        expect(wayToSignIn()).not.toBeNull();
      });
    });

    describe('event', () => {
      it('should send the password again from the submit button', async () => {
        const user = userEvent.setup();
        const router = renderForm();
        await fillIn(user);
        const scrollSpy = vi.spyOn(submit(), 'scrollIntoView');

        await user.click(screen.getByRole('button', { name: 'ลองอีกครั้ง' }));

        expect(resetPasswordSpy).toHaveBeenCalledExactlyOnceWith({
          token: 'TOKEN-1',
          password: 'battery staple',
        });
        expect(document.activeElement).toBe(submit());
        expect(scrollSpy).toHaveBeenCalledOnce();
        expect(router.state.location.pathname).toBe('/reset-password');
      });
    });
  });

  describe('no reply came, then the link is refused on trying again', () => {
    beforeEach(() => {
      useRequestSpy.mockImplementation(() => {
        const [code, setCode] = useState<RefusalCode | LocalProblemCode>(
          LocalProblemCode.NoReply,
        );
        const refuseLink = async () => {
          setCode(RefusalCode.ResetLinkInvalid);
          return { code: RefusalCode.ResetLinkInvalid };
        };
        return { isSending: false, problem: { code }, send: refuseLink };
      });
    });

    describe('event', () => {
      it('should go from the unknown outcome to the refused link', async () => {
        const user = userEvent.setup();
        renderForm();
        await fillIn(user);

        await user.click(screen.getByRole('button', { name: 'ลองอีกครั้ง' }));

        const report = screen.getByRole('alert');
        expect(report.textContent).toContain('ลิงก์นี้ใช้ไม่ได้');
        expect(document.activeElement).toBe(report);
        expect(screen.queryByLabelText('รหัสผ่านใหม่')).toBeNull();
        expect(screen.queryByRole('button')).toBeNull();
      });
    });
  });
});
