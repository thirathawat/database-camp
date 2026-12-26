import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

describe('<HintList />', async () => {
  const onChangeSpy = vi.fn();

  const { default: HintList } = await import('.');

  const hint = { id: 'noun', text: 'Look for a noun.', cost: 5 };
  const renderList = () =>
    render(
      <HintList
        path="activities[0].hints"
        hints={[hint]}
        onChange={onChangeSpy}
        errorOf={() => undefined}
      />,
    );

  describe('normal behavior', () => {
    describe('event', () => {
      it('should report a change of one hint', () => {
        renderList();

        fireEvent.change(screen.getByRole('textbox', { name: 'คำใบ้ที่ 1' }), {
          target: { value: 'Verb' },
        });

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith([
          { ...hint, text: 'Verb' },
        ]);
      });

      it('should add a hint with an ID of its own that costs nothing', async () => {
        renderList();

        await userEvent.click(screen.getByRole('button', { name: 'เพิ่มคำใบ้' }));

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith([
          hint,
          {
            id: expect.stringMatching(/^[0-9a-f]{32}$/) as string,
            text: '',
            cost: 0,
          },
        ]);
      });
    });
  });
});
