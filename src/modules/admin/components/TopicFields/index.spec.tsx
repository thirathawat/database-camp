import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

describe('<TopicFields />', async () => {
  const changeSpy = vi.fn();
  const { default: TopicFields } = await import('.');

  const content = { title: 'Design', summary: 'From needs', position: 2 };
  const renderFields = (isReadOnly = false) =>
    render(
      <TopicFields
        value={content}
        onChange={changeSpy}
        errorOf={(field) => (field === 'title' ? 'กรอกชื่อหัวข้อ' : undefined)}
        isReadOnly={isReadOnly}
      />,
    );
  const field = (name: string) =>
    screen.getByRole<HTMLInputElement>('textbox', { name });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the topic in named fields', () => {
        renderFields();

        expect(field('ชื่อหัวข้อ').value).toBe('Design');
        expect(field('คำอธิบายสั้น (ไม่บังคับ)').value).toBe('From needs');
        expect(field('ลำดับ').value).toBe('2');
      });

      it('should say what is wrong beside the field', () => {
        renderFields();

        expect(field('ชื่อหัวข้อ').getAttribute('aria-invalid')).toBe('true');
        expect(screen.getByText('กรอกชื่อหัวข้อ')).toBeDefined();
      });
    });

    describe('event', () => {
      it.each([
        ['ชื่อหัวข้อ', { ...content, title: 'Design1' }],
        ['คำอธิบายสั้น (ไม่บังคับ)', { ...content, summary: 'From needs1' }],
        ['ลำดับ', { ...content, position: 21 }],
      ])('should report a change of %s', async (name, expected) => {
        renderFields();

        await userEvent.type(field(name), '1');

        expect(changeSpy).toHaveBeenLastCalledWith(expected);
      });
    });
  });

  describe('topic is being sent', () => {
    describe('display', () => {
      it('should keep the fields as they were sent', () => {
        renderFields(true);

        expect(
          screen
            .getAllByRole<HTMLInputElement>('textbox')
            .every((box) => box.readOnly),
        ).toBe(true);
      });
    });
  });
});
