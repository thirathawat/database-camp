import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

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
    });
  });
});
