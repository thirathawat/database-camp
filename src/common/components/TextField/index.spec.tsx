import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import fieldStyles from 'common/styles/field.module.css';
import frameStyles from 'common/components/FieldFrame/styles.module.css';

describe('<TextField />', async () => {
  const onChangeSpy = vi.fn();

  const { default: TextField } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should be a text box named by its label, without an error', () => {
        render(<TextField label="อีเมล" type="email" />);

        const input = screen.getByRole('textbox', { name: 'อีเมล' });
        expect(input.getAttribute('type')).toBe('email');
        expect(input.getAttribute('aria-invalid')).toBeNull();
        expect(input.getAttribute('aria-describedby')).toBeNull();
      });

      it('should look like a field and be valid whatever is passed on', () => {
        render(<TextField label="ชื่อ" aria-invalid />);

        const input = screen.getByRole('textbox');
        expect(input.classList).toContain(fieldStyles.control);
        expect(input.getAttribute('aria-invalid')).toBeNull();
      });

      it('should keep the id, class name and description given to it', () => {
        render(
          <TextField
            label="รหัสผ่าน"
            id="password"
            className="extra"
            aria-describedby="rule"
          />,
        );

        const input = screen.getByLabelText('รหัสผ่าน');
        expect(input.id).toBe('password');
        expect(input.getAttribute('aria-describedby')).toBe('rule');
        expect(input.parentElement?.classList).toContain('extra');
      });
    });

    describe('event', () => {
      it('should call onChange() when type', async () => {
        const user = userEvent.setup();
        render(<TextField label="ชื่อ" onChange={onChangeSpy} />);

        await user.type(screen.getByRole('textbox'), 'a');

        expect(onChangeSpy).toHaveBeenCalledOnce();
      });
    });
  });

  describe('field has an error', () => {
    describe('display', () => {
      it('should be invalid and described by its note and the error', () => {
        render(
          <>
            <TextField
              label="รหัสผ่าน"
              aria-describedby="rule"
              errorMessage="สั้นเกินไป"
            />
            <p id="rule">อย่างน้อย 8 ตัวอักษร</p>
          </>,
        );

        const input = screen.getByRole('textbox', {
          description: 'อย่างน้อย 8 ตัวอักษร สั้นเกินไป',
        });
        expect(input.getAttribute('aria-invalid')).toBe('true');
        expect(screen.getByText('สั้นเกินไป')).toBeDefined();
      });

      it('should set the error apart and hide its icon from a screen reader', () => {
        render(<TextField label="ชื่อ" errorMessage="กรอกชื่อ" />);

        const error = screen.getByText('กรอกชื่อ');
        expect(error.classList).toContain(frameStyles.error);
        expect(error.querySelector('svg')?.getAttribute('aria-hidden')).toBe(
          'true',
        );
      });
    });
  });

  describe('field has a rule', () => {
    describe('display', () => {
      it('should be described by the rule', () => {
        render(<TextField label="ชื่อ" rule="ไม่เกิน 40 ตัวอักษร" />);

        const input = screen.getByRole('textbox', {
          name: 'ชื่อ',
          description: 'ไม่เกิน 40 ตัวอักษร',
        });
        expect(input.getAttribute('rule')).toBeNull();
      });

      it('should put label, box, error and rule in that order', () => {
        render(<TextField label="ชื่อ" rule="ไม่เกิน 40" errorMessage="กรอกชื่อ" />);

        const parts = screen.getByRole('textbox').parentElement?.children;
        expect(
          Array.from(parts ?? [], (part) => [part.tagName, part.textContent]),
        ).toEqual([
          ['LABEL', 'ชื่อ'],
          ['INPUT', ''],
          ['P', 'กรอกชื่อ'],
          ['P', 'ไม่เกิน 40'],
        ]);
      });

      it('should be described by the given note, the rule and the error', () => {
        render(
          <>
            <TextField
              label="ชื่อ"
              aria-describedby="note"
              rule="ไม่เกิน 40"
              errorMessage="กรอกชื่อ"
            />
            <p id="note">ผู้อื่นเห็นได้</p>
          </>,
        );

        expect(
          screen.getByRole('textbox', {
            description: 'ผู้อื่นเห็นได้ ไม่เกิน 40 กรอกชื่อ',
          }),
        ).toBeDefined();
      });
    });
  });
});
