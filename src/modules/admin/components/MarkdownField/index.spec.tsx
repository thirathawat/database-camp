import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

describe('<MarkdownField />', async () => {
  const onChangeSpy = vi.fn();

  const { default: MarkdownField } = await import('.');

  const renderField = (value = '## คีย์') =>
    render(
      <MarkdownField
        label="เนื้อหา"
        name="text"
        value={value}
        onChange={onChangeSpy}
      />,
    );
  const toggle = (name: string) =>
    userEvent.click(screen.getByRole('button', { name }));

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the text as it is written', () => {
        renderField();

        expect(
          screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'เนื้อหา' })
            .value,
        ).toBe('## คีย์');
        expect(screen.queryByRole('heading')).toBeNull();
      });

      it('should mark an optional text in its label only', () => {
        render(
          <MarkdownField
            label="เรื่องราว"
            name="story"
            isOptional
            value=""
            onChange={onChangeSpy}
          />,
        );

        expect(
          screen.getByRole('textbox', { name: 'เรื่องราว (ไม่บังคับ)' }),
        ).toBeDefined();
        expect(
          screen.getByRole('button', { name: 'ดูตัวอย่างเรื่องราว' }),
        ).toBeDefined();
      });
    });

    describe('event', () => {
      it('should report what is written', async () => {
        renderField('');

        await userEvent.type(screen.getByRole('textbox'), 'ก');

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith('ก');
      });

      it('should show and hide what learners will see', async () => {
        renderField();

        await toggle('ดูตัวอย่างเนื้อหา');

        const preview = screen.getByRole('region', {
          name: 'ตัวอย่างที่ผู้เรียนเห็น',
        });
        expect(preview.textContent).toContain('คีย์');
        expect(screen.getByRole('heading', { name: 'คีย์' })).toBeDefined();

        await toggle('ซ่อนตัวอย่างเนื้อหา');

        expect(screen.queryByRole('heading', { name: 'คีย์' })).toBeNull();
      });
    });
  });
});
