import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

describe('<TextItem />', async () => {
  const onChangeSpy = vi.fn();

  const { default: TextItem } = await import('.');

  describe('normal behavior', () => {
    describe('event', () => {
      it('should show a text with its problem and report a change', () => {
        render(
          <TextItem
            part="ก"
            path="decoys[0]"
            name="ตัวหลอกที่ 1"
            errorMessage="กรอกข้อความ"
            onChange={onChangeSpy}
          />,
        );
        const box = screen.getByRole<HTMLTextAreaElement>('textbox', {
          name: 'ตัวหลอกที่ 1',
          description: 'กรอกข้อความ',
        });
        expect([box.name, box.value]).toEqual(['decoys[0]', 'ก']);

        fireEvent.change(box, { target: { value: 'ข' } });

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith('ข');
      });
    });
  });
});
