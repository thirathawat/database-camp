import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { UseRequestReturn } from 'modules/api/hooks/useRequest/types';
import { LocalProblemCode, RefusalCode } from 'modules/api/constants';
import getDescriptions from 'testUtils/getDescriptions';

describe('<RenameForm />', async () => {
  const sendSpy = vi.fn<UseRequestReturn['send']>();
  const useRequestSpy = vi.fn<() => UseRequestReturn>();
  const renameAccountSpy = vi.fn();
  vi.doMock('modules/api/hooks/useRequest', () => ({
    default: useRequestSpy,
  }));
  vi.doMock('modules/api/services/renameAccount', () => ({
    default: renameAccountSpy,
  }));

  const { default: RenameForm } = await import('.');

  const field = () => screen.getByLabelText<HTMLInputElement>('ชื่อ');
  const submit = () => screen.getByRole('button', { name: 'บันทึกชื่อ' });
  const status = () => screen.getByRole('status').textContent;
  const said = () => getDescriptions(field());

  const save = async (name: string) => {
    const user = userEvent.setup();
    await user.clear(field());
    await user.type(field(), name);
    await user.click(submit());
    return user;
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
      it('should start from the current name with the rule in view', () => {
        render(<RenameForm name="Mint" />);

        expect(field().value).toBe('Mint');
        expect(field().getAttribute('name')).toBe('name');
        expect(said()).toEqual(['ไม่เกิน 40 ตัวอักษร ผู้เรียนคนอื่นเห็นชื่อนี้']);
        expect(status()).toBe('');
      });
    });

    describe('event', () => {
      it('should keep the browser from loading the page again', () => {
        render(<RenameForm name="Mint" />);
        const form = submit().closest('form') as HTMLFormElement;

        expect(fireEvent.submit(form)).toBe(false);
      });

      it('should call renameAccount() and announce that it was saved', async () => {
        render(<RenameForm name="Mint" />);

        await save('Mint J');

        expect(renameAccountSpy).toHaveBeenCalledExactlyOnceWith('Mint J');
        expect(status()).toBe('บันทึกชื่อแล้ว');
      });

      it('should take the notice back once the name is changed', async () => {
        render(<RenameForm name="Mint" />);
        const user = await save('Mint J');

        await user.type(field(), 'a');

        expect(status()).toBe('');
      });
    });
  });

  describe('name was saved and is sent again', () => {
    describe('event', () => {
      it('should take the notice back until the reply comes', async () => {
        render(<RenameForm name="Mint" />);
        const user = await save('Mint J');
        sendSpy.mockReturnValue(new Promise(() => {}));

        await user.click(submit());

        expect(status()).toBe('');
      });
    });
  });

  describe('name is mistaken', () => {
    describe('event', () => {
      it('should say that it is empty, go to it and send nothing', async () => {
        const user = userEvent.setup();
        render(<RenameForm name="Mint" />);
        await user.clear(field());

        await user.click(submit());

        expect(said()).toContain('กรอกชื่อ');
        expect(document.activeElement).toBe(field());
        expect(sendSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('request is on its way', () => {
    describe('display', () => {
      it('should say on the button that it is working', () => {
        useRequestSpy.mockReturnValue({ isSending: true, send: sendSpy });

        render(<RenameForm name="Mint" />);

        expect(screen.getByRole('button', { name: 'กำลังบันทึก' })).toBeDefined();
      });
    });

    describe('event', () => {
      it('should keep the name as it was sent', async () => {
        useRequestSpy.mockReturnValue({ isSending: true, send: sendSpy });
        const user = userEvent.setup();
        render(<RenameForm name="Mint" />);

        await user.type(field(), 'a');

        expect(field().value).toBe('Mint');
        expect(field().readOnly).toBe(true);
      });
    });
  });

  describe('server refuses the name', () => {
    describe('display', () => {
      it('should say so beside the field and go to it', () => {
        useRequestSpy.mockReturnValue({
          isSending: false,
          problem: { code: RefusalCode.NameInvalid },
          send: sendSpy,
        });

        render(<RenameForm name="Mint" />);

        expect(said()).toContain('ชื่อนี้ไม่ตรงตามกติกา');
        expect(document.activeElement).toBe(field());
        expect(screen.queryByRole('alert')).toBeNull();
      });
    });
  });

  describe('the refused name is edited', () => {
    describe('event', () => {
      it('should drop what was said about it', async () => {
        useRequestSpy.mockReturnValue({
          isSending: false,
          problem: { code: RefusalCode.NameInvalid },
          send: sendSpy,
        });
        const user = userEvent.setup();
        render(<RenameForm name="Mint" />);

        await user.type(field(), 'a');

        expect(screen.queryByText('ชื่อนี้ไม่ตรงตามกติกา')).toBeNull();
        expect(screen.queryByRole('alert')).toBeNull();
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
        render(<RenameForm name="Mint" />);
        const report = screen.getByRole('alert').textContent;
        const scrollSpy = vi.spyOn(submit(), 'scrollIntoView');

        await user.click(screen.getByRole('button', { name: 'ลองอีกครั้ง' }));

        expect(report).toContain('ไม่ได้รับคำตอบ คำขออาจส่งไม่ถึงระบบ');
        expect(renameAccountSpy).toHaveBeenCalledExactlyOnceWith('Mint');
        expect(document.activeElement).toBe(submit());
        expect(scrollSpy).toHaveBeenCalledOnce();
      });

      it('should not announce that it was saved', async () => {
        sendSpy.mockResolvedValue({ code: LocalProblemCode.NoReply });
        render(<RenameForm name="Mint" />);

        await save('Mint J');

        expect(status()).toBe('');
      });
    });
  });
});
