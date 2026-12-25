import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { SubmitEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';
import styles from 'common/styles/button.module.css';

describe('<Button />', async () => {
  const onSubmitSpy = vi.fn((event: SubmitEvent) => event.preventDefault());

  const { default: Button } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should look like the main button', () => {
        render(<Button>ส่งคำตอบ</Button>);

        const button = screen.getByRole('button', { name: 'ส่งคำตอบ' });
        expect(button.classList).toContain(styles.button);
        expect(button.classList).toContain(styles.main);
      });

      it('should keep the class name and attributes given to it', () => {
        render(
          <Button className="extra" aria-describedby="note">
            ส่งคำตอบ
          </Button>,
        );

        const button = screen.getByRole('button');
        expect(button.classList).toContain('extra');
        expect(button.classList).toContain(styles.main);
        expect(button.getAttribute('aria-describedby')).toBe('note');
      });
    });

    describe('event', () => {
      it('should not submit the form around it when click the button', async () => {
        const user = userEvent.setup();
        render(
          <form onSubmit={onSubmitSpy}>
            <Button>ส่งคำตอบ</Button>
          </form>,
        );

        await user.click(screen.getByRole('button'));

        expect(onSubmitSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe.each`
    variant
    ${'main'}
    ${'nextStep'}
    ${'soft'}
  `('variant = $variant', ({ variant }) => {
    describe('display', () => {
      it('should use the look of the variant', () => {
        render(<Button variant={variant}>ส่งคำตอบ</Button>);

        expect(screen.getByRole('button').classList).toContain(styles[variant]);
      });
    });
  });

  describe('button is working', () => {
    describe('display', () => {
      it('should name what it is doing and keep the focus', async () => {
        const user = userEvent.setup();
        const { rerender } = render(<Button>ส่งคำตอบ</Button>);
        await user.tab();

        rerender(<Button workingLabel="กำลังส่ง">ส่งคำตอบ</Button>);

        const button = screen.getByRole('button', { name: 'กำลังส่ง' });
        expect(button.getAttribute('aria-disabled')).toBe('true');
        expect(document.activeElement).toBe(button);
        expect(screen.queryByText('ส่งคำตอบ')).toBeNull();
      });
    });

    describe('event', () => {
      it('should neither call onClick() nor submit the form when click again', async () => {
        const user = userEvent.setup();
        const onClickSpy = vi.fn();
        render(
          <form onSubmit={onSubmitSpy}>
            <Button type="submit" workingLabel="กำลังส่ง" onClick={onClickSpy}>
              ส่งคำตอบ
            </Button>
          </form>,
        );

        await user.click(screen.getByRole('button'));

        expect(onClickSpy).not.toHaveBeenCalled();
        expect(onSubmitSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('button is idle and type is submit', () => {
    describe('event', () => {
      it('should call onClick() and submit the form when click the button', async () => {
        const user = userEvent.setup();
        const onClickSpy = vi.fn();
        render(
          <form onSubmit={onSubmitSpy}>
            <Button type="submit" onClick={onClickSpy}>
              ส่งคำตอบ
            </Button>
          </form>,
        );

        await user.click(screen.getByRole('button'));

        expect(onClickSpy).toHaveBeenCalledOnce();
        expect(onSubmitSpy).toHaveBeenCalledOnce();
      });
    });
  });
});
