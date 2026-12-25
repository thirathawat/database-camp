import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<OpenedHint />', async () => {
  const { default: OpenedHint } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the text of an earlier visit and leave the focus', () => {
        render(<OpenedHint number={1} text="ดูคำ**นาม**" isNew={false} />);

        expect(screen.getByRole('heading', { name: 'คำใบ้ที่ 1' })).toBeDefined();
        expect(screen.getByText('นาม').tagName).toBe('STRONG');
        expect(document.activeElement).toBe(document.body);
      });
    });
  });

  describe('hint is opened in this visit', () => {
    describe('display', () => {
      it('should take the focus, so that the text is read', () => {
        render(<OpenedHint number={2} text="ดูคำนาม" isNew />);

        expect(document.activeElement?.textContent).toBe('คำใบ้ที่ 2ดูคำนาม');
      });
    });
  });

  describe('learner has moved on while it was opening', () => {
    describe('display', () => {
      it('should leave the focus in the exercise', () => {
        const view = (isOpened: boolean) => (
          <>
            <input aria-label="คำตอบ" />
            {isOpened && <OpenedHint number={2} text="ดูคำนาม" isNew />}
          </>
        );
        const { rerender } = render(view(false));
        screen.getByRole('textbox').focus();

        rerender(view(true));

        expect(document.activeElement).toBe(screen.getByRole('textbox'));
      });
    });
  });
});
