import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

describe('<WholeNumberField />', async () => {
  const { default: WholeNumberField } = await import('.');

  const changeSpy = vi.fn();

  function Owner({ initial }: { initial: number }) {
    const [value, setValue] = useState(initial);

    const handleChange = (next: number) => {
      changeSpy(next);
      setValue(next);
    };

    return (
      <>
        <WholeNumberField label="ลำดับ" value={value} onChange={handleChange} />
        <button onClick={() => setValue(7)}>แทนค่า</button>
      </>
    );
  }

  const field = () => screen.getByRole<HTMLInputElement>('textbox');
  const enter = async (text: string) => {
    const user = userEvent.setup();
    render(<Owner initial={3} />);
    await user.clear(field());
    await user.type(field(), text);
    return user;
  };

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the number and open the keyboard of numbers', () => {
        render(<Owner initial={3} />);

        expect(field().value).toBe('3');
        expect(field().inputMode).toBe('numeric');
      });
    });

    describe('event', () => {
      it.each([
        ['12', 12],
        ['-2', -2],
        [' 5 ', 5],
        ['-0', 0],
      ])('should report "%s" as a number', async (text, expected) => {
        await enter(text);

        expect(changeSpy).toHaveBeenLastCalledWith(expected);
        expect(field().value).toBe(text);
      });
    });
  });

  describe('text is not a whole number', () => {
    describe('event', () => {
      it.each(['1.5', '1e3', 'สาม', '9007199254740993'])(
        'should keep "%s" and report that it is not a number',
        async (text) => {
          await enter(text);

          expect(changeSpy).toHaveBeenLastCalledWith(NaN);
          expect(field().value).toBe(text);
        },
      );

      it('should report an empty box as not a number', async () => {
        const user = userEvent.setup();
        render(<Owner initial={3} />);

        await user.clear(field());

        expect(changeSpy).toHaveBeenLastCalledWith(NaN);
        expect(field().value).toBe('');
      });
    });
  });

  describe('value is not a number from the start', () => {
    describe('display', () => {
      it('should show an empty box', () => {
        render(<Owner initial={NaN} />);

        expect(field().value).toBe('');
      });
    });
  });

  describe('owner replaces the number', () => {
    describe('display', () => {
      it('should show the new one instead of what was typed', async () => {
        const user = await enter('x');

        await user.click(screen.getByRole('button', { name: 'แทนค่า' }));

        expect(field().value).toBe('7');
      });
    });
  });
});
