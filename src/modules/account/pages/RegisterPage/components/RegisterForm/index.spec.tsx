import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { UseRequestReturn } from 'modules/api/hooks/useRequest/types';
import { LocalProblemCode, RefusalCode } from 'modules/api/constants';
import getDescriptions from 'testUtils/getDescriptions';

describe('<RegisterForm />', async () => {
  const sendSpy = vi.fn<UseRequestReturn['send']>();
  const useRequestSpy = vi.fn<() => UseRequestReturn>();
  const registerAccountSpy = vi.fn();

  vi.doMock('modules/api/hooks/useRequest', () => ({
    default: useRequestSpy,
  }));
  vi.doMock('modules/api/services/registerAccount', () => ({
    default: registerAccountSpy,
  }));

  const { default: RegisterForm } = await import('.');

  const renderForm = () =>
    render(<RegisterForm />, {
      wrapper: ({ children }) => (
        <MemoryRouter initialEntries={['/register?destination=%2Fexams']}>
          {children}
        </MemoryRouter>
      ),
    });

  const field = (label: string) => screen.getByLabelText(label);
  const submit = () => screen.getByRole('button', { name: 'สมัครสมาชิก' });
  const saidOf = (label: string) => getDescriptions(field(label));

  const fillIn = async (
    user: ReturnType<typeof userEvent.setup>,
    {
      name = 'Mint',
      email = 'mint@example.com',
      password = 'password',
    }: { name?: string; email?: string; password?: string } = {},
  ) => {
    if (name) {
      await user.type(field('ชื่อ'), name);
    }
    await user.type(field('อีเมล'), email);
    await user.type(field('รหัสผ่าน'), password);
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
      it('should ask for a name, an address and a password with the rules in view', () => {
        renderForm();

        expect(field('ชื่อ').getAttribute('name')).toBe('name');
        expect(field('ชื่อ').getAttribute('autocomplete')).toBe('nickname');
        expect(field('อีเมล').getAttribute('type')).toBe('email');
        expect(field('อีเมล').getAttribute('autocomplete')).toBe('email');
        expect(field('รหัสผ่าน').getAttribute('type')).toBe('password');
        expect(field('รหัสผ่าน').getAttribute('autocomplete')).toBe(
          'new-password',
        );
        expect(saidOf('ชื่อ')).toEqual(['ไม่เกิน 40 ตัวอักษร ผู้เรียนคนอื่นเห็นชื่อนี้']);
        expect(saidOf('รหัสผ่าน')).toEqual([
          'อย่างน้อย 8 ตัวอักษร และไม่เกิน 72 ไบต์ (อักษรไทยตัวละ 3 ไบต์)',
        ]);
        expect(submit().getAttribute('type')).toBe('submit');
        expect(screen.queryByRole('alert')).toBeNull();
      });
    });

    describe('event', () => {
      it('should keep the browser from loading the page again', () => {
        renderForm();
        const form = submit().closest('form') as HTMLFormElement;

        expect(fireEvent.submit(form)).toBe(false);
      });

      it('should call registerAccount() with what was entered when submit', async () => {
        const user = userEvent.setup();
        renderForm();
        await fillIn(user);

        await user.click(submit());

        expect(registerAccountSpy).toHaveBeenCalledExactlyOnceWith({
          name: 'Mint',
          email: 'mint@example.com',
          password: 'password',
        });
      });
    });
  });

  describe('something entered is mistaken', () => {
    describe('event', () => {
      it.each([
        ['name', { name: '' }, 'ชื่อ', 'กรอกชื่อ'],
        [
          'address',
          { email: 'mint' },
          'อีเมล',
          'กรอกอีเมลให้ครบ เช่น name@example.com',
        ],
        [
          'password',
          { password: 'short77' },
          'รหัสผ่าน',
          'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร',
        ],
      ])(
        'should say what is wrong with the %s, go to it and send nothing',
        async (_case, entry, label, mistake) => {
          const user = userEvent.setup();
          renderForm();
          await fillIn(user, entry);

          await user.click(submit());

          expect(saidOf(label)).toContain(mistake);
          expect(document.activeElement).toBe(field(label));
          expect(sendSpy).not.toHaveBeenCalled();
        },
      );

      it('should mark every mistaken field and go to the first', async () => {
        const user = userEvent.setup();
        renderForm();
        await fillIn(user, { email: 'mint', password: 'short77' });

        await user.click(submit());

        expect(saidOf('อีเมล')).toContain('กรอกอีเมลให้ครบ เช่น name@example.com');
        expect(saidOf('รหัสผ่าน')).toContain('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร');
        expect(document.activeElement).toBe(field('อีเมล'));
      });
    });
  });

  describe('request is on its way', () => {
    describe('display', () => {
      it('should say on the button that it is working', () => {
        useRequestSpy.mockReturnValue({ isSending: true, send: sendSpy });

        renderForm();

        expect(screen.getByRole('button', { name: 'กำลังสมัคร' })).toBeDefined();
      });
    });

    describe('event', () => {
      it('should keep the fields as they were sent', async () => {
        useRequestSpy.mockReturnValue({ isSending: true, send: sendSpy });
        const user = userEvent.setup();
        renderForm();

        await user.type(field('ชื่อ'), 'a');

        expect(field('ชื่อ')).toHaveProperty('value', '');
        expect(
          ['ชื่อ', 'อีเมล', 'รหัสผ่าน'].map((label) =>
            field(label).hasAttribute('readonly'),
          ),
        ).toEqual([true, true, true]);
      });
    });
  });

  describe.each`
    code                           | label       | message
    ${RefusalCode.NameInvalid}     | ${'ชื่อ'}     | ${'ชื่อนี้ไม่ตรงตามกติกา'}
    ${RefusalCode.EmailInvalid}    | ${'อีเมล'}   | ${'อีเมลนี้ใช้ไม่ได้ ตรวจอีกครั้ง'}
    ${RefusalCode.EmailTaken}      | ${'อีเมล'}   | ${'อีเมลนี้มีบัญชีแล้ว'}
    ${RefusalCode.PasswordInvalid} | ${'รหัสผ่าน'} | ${'รหัสผ่านนี้ไม่ตรงตามกติกา'}
  `('server refuses with $code', ({ code, label, message }) => {
    beforeEach(() => {
      useRequestSpy.mockReturnValue({
        isSending: false,
        problem: { code },
        send: sendSpy,
      });
    });

    describe('display', () => {
      it('should say so beside the field and go to it', () => {
        renderForm();

        expect(saidOf(label)).toContain(message);
        expect(document.activeElement).toBe(field(label));
        expect(screen.queryByRole('alert')).toBeNull();
      });
    });
  });

  describe('server refuses because the address is taken', () => {
    describe('display', () => {
      it('should offer to sign in with it, keeping the destination', () => {
        useRequestSpy.mockReturnValue({
          isSending: false,
          problem: { code: RefusalCode.EmailTaken },
          send: sendSpy,
        });

        renderForm();

        expect(
          screen
            .getByRole('link', { name: 'เข้าสู่ระบบด้วยอีเมลนี้' })
            .getAttribute('href'),
        ).toBe('/login?destination=%2Fexams');
      });
    });
  });

  describe('a field is changed after a refusal', () => {
    beforeEach(() => {
      useRequestSpy.mockReturnValue({
        isSending: false,
        problem: { code: RefusalCode.EmailTaken },
        send: sendSpy,
      });
    });

    const signInLink = () =>
      screen.queryByRole('link', { name: 'เข้าสู่ระบบด้วยอีเมลนี้' });

    describe('event', () => {
      it('should drop what was said about the refused field, also after another mistake', async () => {
        const user = userEvent.setup();
        renderForm();
        await fillIn(user, { password: 'short77' });

        await user.click(submit());

        expect(saidOf('รหัสผ่าน')).toContain('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร');
        expect(saidOf('อีเมล')).toEqual([]);
        expect(signInLink()).toBeNull();
        expect(screen.queryByRole('alert')).toBeNull();
      });

      it('should keep it when another field changes', async () => {
        const user = userEvent.setup();
        renderForm();

        await user.type(field('ชื่อ'), 'a');

        expect(saidOf('อีเมล')).toContain('อีเมลนี้มีบัญชีแล้ว');
        expect(signInLink()).not.toBeNull();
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

    describe('display', () => {
      it('should report the failure and mark no field', () => {
        renderForm();

        expect(screen.getByRole('alert').textContent).toContain(
          'ไม่ได้รับคำตอบ คำขออาจส่งไม่ถึงระบบ',
        );
        expect(document.activeElement).toBe(document.body);
      });
    });

    describe('event', () => {
      it('should send what was entered again from the submit button', async () => {
        const user = userEvent.setup();
        renderForm();
        await fillIn(user);
        const scrollSpy = vi.spyOn(submit(), 'scrollIntoView');

        await user.click(screen.getByRole('button', { name: 'ลองอีกครั้ง' }));

        expect(registerAccountSpy).toHaveBeenCalledExactlyOnceWith({
          name: 'Mint',
          email: 'mint@example.com',
          password: 'password',
        });
        expect(document.activeElement).toBe(submit());
        expect(scrollSpy).toHaveBeenCalledOnce();
      });
    });
  });
});
