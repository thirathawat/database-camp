import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

describe('<DecoyList />', async () => {
  const onChangeSpy = vi.fn();

  const { default: DecoyList } = await import('.');

  describe('normal behavior', () => {
    describe('event', () => {
      it('should say what the decoys are and add one', async () => {
        render(
          <DecoyList
            path="decoys"
            title="คำที่ไม่มีคู่"
            decoys={['Key']}
            onChange={onChangeSpy}
            errorOf={() => undefined}
          />,
        );
        expect(
          screen.getByRole('heading', { level: 3, name: 'คำที่ไม่มีคู่' }),
        ).toBeDefined();

        await userEvent.click(
          screen.getByRole('button', { name: 'เพิ่มตัวหลอก' }),
        );

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith(['Key', '']);
      });
    });
  });

  describe('there are several kinds of decoys', () => {
    describe('display', () => {
      it('should call them what they are', () => {
        render(
          <DecoyList
            path="decoys"
            title="ตารางหลอก"
            nameOf={(number) => `ตารางหลอกที่ ${number}`}
            addLabel="เพิ่มตารางหลอก"
            decoys={['Key']}
            onChange={onChangeSpy}
            errorOf={() => undefined}
          />,
        );

        expect(
          screen.getByRole('textbox', { name: 'ตารางหลอกที่ 1' }),
        ).toBeDefined();
        expect(
          screen.getByRole('button', { name: 'เพิ่มตารางหลอก' }),
        ).toBeDefined();
      });
    });
  });
});
