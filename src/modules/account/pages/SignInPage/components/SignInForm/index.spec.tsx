import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { UseRequestReturn } from 'modules/api/hooks/useRequest/types';
import { LocalProblemCode, RefusalCode } from 'modules/api/constants';
import getDescriptions from 'testUtils/getDescriptions';

describe('<SignInForm />', async () => {
  const sendSpy = vi.fn<UseRequestReturn['send']>();
  const useRequestSpy = vi.fn<() => UseRequestReturn>();
  const signInSpy = vi.fn();

  vi.doMock('modules/api/hooks/useRequest', () => ({
    default: useRequestSpy,
  }));
  vi.doMock('modules/api/services/signIn', () => ({ default: signInSpy }));

  const { default: SignInForm } = await import('.');

  const field = (label: string) =>
    screen.getByLabelText<HTMLInputElement>(label);
  const submit = () => screen.getByRole('button', { name: 'เข้าสู่ระบบ' });
  const saidOf = (label: string) => getDescriptions(field(label));

  const fillIn = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.type(field('อีเมล'), 'mint@example.com');
    await user.type(field('รหัสผ่าน'), 'secret');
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
      it('should ask for an address and a password', () => {
        render(<SignInForm />);

        expect(field('อีเมล').getAttribute('type')).toBe('email');
        expect(field('อีเมล').getAttribute('autocomplete')).toBe('username');
        expect(field('รหัสผ่าน').getAttribute('type')).toBe('password');
        expect(field('รหัสผ่าน').getAttribute('autocomplete')).toBe(
          'current-password',
        );
        expect(submit().getAttribute('type')).toBe('submit');
        expect(screen.queryByRole('alert')).toBeNull();
      });
    });

    describe('event', () => {
      it('should keep the browser from loading the page again', () => {
        render(<SignInForm />);
        const form = submit().closest('form') as HTMLFormElement;

        expect(fireEvent.submit(form)).toBe(false);
      });

      it('should call signIn() with what was entered when submit', async () => {
        const user = userEvent.setup();
        render(<SignInForm />);
        await fillIn(user);

        await user.click(submit());

        expect(signInSpy).toHaveBeenCalledExactlyOnceWith({
          email: 'mint@example.com',
          password: 'secret',
        });
        expect(field('รหัสผ่าน').value).toBe('secret');
      });
    });
  });

  describe('a field is empty', () => {
    describe('event', () => {
      it.each([
        ['อีเมล', 'กรอกอีเมล', 'รหัสผ่าน', 'secret'],
        ['รหัสผ่าน', 'กรอกรหัสผ่าน', 'อีเมล', 'mint@example.com'],
      ])(
        'should mark %s, go to it and send nothing',
        async (empty, mistake, filled, value) => {
          const user = userEvent.setup();
          render(<SignInForm />);
          await user.type(field(filled), value);

          await user.click(submit());

          expect(saidOf(empty)).toEqual([mistake]);
          expect(saidOf(filled)).toEqual([]);
          expect(document.activeElement).toBe(field(empty));
          expect(sendSpy).not.toHaveBeenCalled();
        },
      );
    });
  });

  describe('request is on its way', () => {
    describe('display', () => {
      it('should say on the button that it is working', () => {
        useRequestSpy.mockReturnValue({ isSending: true, send: sendSpy });

        render(<SignInForm />);

        expect(
          screen.getByRole('button', { name: 'กำลังเข้าสู่ระบบ' }),
        ).toBeDefined();
      });
    });

    describe('event', () => {
      it('should keep the fields as they were sent', async () => {
        useRequestSpy.mockReturnValue({ isSending: true, send: sendSpy });
        const user = userEvent.setup();
        render(<SignInForm />);

        await user.type(field('อีเมล'), 'a');

        expect(field('อีเมล')).toHaveProperty('value', '');
        expect(
          ['อีเมล', 'รหัสผ่าน'].map((label) =>
            field(label).hasAttribute('readonly'),
          ),
        ).toEqual([true, true]);
      });
    });
  });

  describe('server refuses the address or the password', () => {
    beforeEach(() => {
      const problem = { code: RefusalCode.CredentialsWrong };
      useRequestSpy.mockReturnValue({
        isSending: false,
        problem,
        send: sendSpy,
      });
      sendSpy.mockResolvedValue(problem);
    });

    describe('display', () => {
      it('should say that one is wrong without saying which', () => {
        render(<SignInForm />);

        expect(screen.getByRole('alert').textContent).toBe(
          'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
        );
        expect(screen.queryByRole('button', { name: 'ลองอีกครั้ง' })).toBeNull();
      });
    });

    describe('event', () => {
      it('should keep the address and ask for the password again', async () => {
        const user = userEvent.setup();
        render(<SignInForm />);
        await fillIn(user);

        await user.click(submit());

        expect(field('อีเมล').value).toBe('mint@example.com');
        expect(field('รหัสผ่าน').value).toBe('');
        expect(document.activeElement).toBe(field('รหัสผ่าน'));
      });

      it('should leave a person who moved on where they are', async () => {
        const user = userEvent.setup();
        render(
          <>
            <a href="/">หน้าแรก</a>
            <SignInForm />
          </>,
        );
        const away = screen.getByRole('link');
        sendSpy.mockImplementation(async () => {
          away.focus();
          return { code: RefusalCode.CredentialsWrong };
        });
        await fillIn(user);

        await user.click(submit());

        expect(field('รหัสผ่าน').value).toBe('');
        expect(document.activeElement).toBe(away);
      });
    });
  });

  describe('server refuses after too many tries', () => {
    beforeEach(() => {
      const problem = { code: RefusalCode.TooManySignIns };
      useRequestSpy.mockReturnValue({
        isSending: false,
        problem,
        send: sendSpy,
      });
      sendSpy.mockImplementation(async (request) => {
        await request();
        return problem;
      });
    });

    describe('display', () => {
      it('should say that there were too many and how long to wait', () => {
        render(<SignInForm />);

        expect(screen.getByRole('alert').textContent).toBe(
          'ลองเข้าสู่ระบบหลายครั้งเกินไป รอไม่เกิน 15 นาที แล้วลองอีกครั้ง',
        );
        expect(screen.queryByRole('button', { name: 'ลองอีกครั้ง' })).toBeNull();
      });
    });

    describe('event', () => {
      it('should keep what was entered, to send again later', async () => {
        const user = userEvent.setup();
        render(<SignInForm />);
        await fillIn(user);

        await user.click(submit());
        await user.click(submit());

        expect(field('อีเมล').value).toBe('mint@example.com');
        expect(field('รหัสผ่าน').value).toBe('secret');
        expect(signInSpy).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe('no reply comes', () => {
    beforeEach(() => {
      useRequestSpy.mockReturnValue({
        isSending: false,
        problem: { code: LocalProblemCode.NoReply },
        send: sendSpy,
      });
    });

    describe('event', () => {
      it('should report it and send again from the submit button', async () => {
        const user = userEvent.setup();
        render(<SignInForm />);
        await fillIn(user);
        const report = screen.getByRole('alert').textContent;
        const scrollSpy = vi.spyOn(submit(), 'scrollIntoView');

        await user.click(screen.getByRole('button', { name: 'ลองอีกครั้ง' }));

        expect(report).toContain('ไม่ได้รับคำตอบ คำขออาจส่งไม่ถึงระบบ');
        expect(signInSpy).toHaveBeenCalledOnce();
        expect(document.activeElement).toBe(submit());
        expect(scrollSpy).toHaveBeenCalledOnce();
      });
    });
  });
});
