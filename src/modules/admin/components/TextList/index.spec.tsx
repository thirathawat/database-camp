import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

describe('<TextList />', async () => {
  const onChangeSpy = vi.fn();

  const { default: TextList } = await import('.');

  const renderList = () =>
    render(
      <TextList
        path="decoys"
        texts={['ก', 'ข']}
        onChange={onChangeSpy}
        nameOf={(number) => `ตัวหลอกที่ ${number}`}
        addLabel="เพิ่มตัวหลอก"
        errorOf={(path) => `ผิดที่ ${path}`}
      />,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should name each text by its place and show what is wrong with it', () => {
        renderList();

        const box = screen.getByRole<HTMLTextAreaElement>('textbox', {
          name: 'ตัวหลอกที่ 2',
        });
        expect(box.name).toBe('decoys[1]');
        expect(box.value).toBe('ข');
        expect(screen.getByText('ผิดที่ decoys[1]')).toBeDefined();
      });

      it('should show what is wrong with the list', () => {
        renderList();

        expect(
          screen.getByRole('button', { description: 'ผิดที่ decoys' }),
        ).toBeDefined();
      });
    });

    describe('event', () => {
      it('should change one text', () => {
        renderList();

        fireEvent.change(screen.getByRole('textbox', { name: 'ตัวหลอกที่ 1' }), {
          target: { value: 'ค' },
        });

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith(['ค', 'ข']);
      });

      it.each([
        ['เพิ่มตัวหลอก', ['ก', 'ข', '']],
        ['ลบตัวหลอกที่ 1', ['ข']],
      ])('should change the list with "%s"', async (name, texts) => {
        renderList();

        await userEvent.click(screen.getByRole('button', { name }));

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith(texts);
      });
    });
  });
});
