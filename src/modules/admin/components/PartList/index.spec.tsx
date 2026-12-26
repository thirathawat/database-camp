import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

interface Part {
  id?: string;
  text: string;
}

describe('<PartList />', async () => {
  const onChangeSpy = vi.fn();

  const { default: PartList } = await import('.');

  const Page = ({ initial }: { initial: Part[] }) => {
    const [parts, setParts] = useState(initial);
    const handleChange = (next: Part[]) => {
      onChangeSpy(next);
      setParts(next);
    };
    return (
      <PartList
        path="hints"
        parts={parts}
        onChange={handleChange}
        nameOf={(number) => `คำใบ้ที่ ${number}`}
        addLabel="เพิ่มคำใบ้"
        create={() => ({ text: '' })}
        errorMessage="เพิ่มอย่างน้อยหนึ่งข้อ"
      >
        {({ part, path, onChange }) => (
          <input
            name={`${path}.text`}
            value={part.text}
            onChange={({ target }) => onChange({ ...part, text: target.value })}
          />
        )}
      </PartList>
    );
  };
  const renderList = (...texts: string[]) =>
    render(<Page initial={texts.map((text) => ({ text }))} />);
  const button = (name: string) => screen.getByRole('button', { name });
  const field = (index: number) =>
    document.getElementsByName(`hints[${index}].text`)[0];

  describe('normal behavior', () => {
    describe('display', () => {
      it('should name each part and its fields by their place', () => {
        renderList('a', 'b');

        expect(
          screen
            .getAllByRole('group')
            .map((part) => part.getAttribute('aria-label')),
        ).toEqual(['คำใบ้ที่ 1', 'คำใบ้ที่ 2']);
        expect((field(1) as HTMLInputElement).value).toBe('b');
      });

      it('should tell a problem of the list at the button that adds', () => {
        renderList();

        expect(
          screen.getByRole('button', { description: 'เพิ่มอย่างน้อยหนึ่งข้อ' }).id,
        ).toBe('hints');
      });
    });

    describe('event', () => {
      it('should change one part and leave the others', async () => {
        renderList('a', 'b');

        await userEvent.type(field(1) as HTMLElement, '!');

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith([
          { text: 'a' },
          { text: 'b!' },
        ]);
      });

      it('should add a part at the end and go to it', async () => {
        renderList('a');

        await userEvent.click(button('เพิ่มคำใบ้'));

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith([
          { text: 'a' },
          { text: '' },
        ]);
        expect(document.activeElement).toBe(field(1));
      });

      it.each([
        ['คำใบ้ที่ 2', [{ text: 'a' }, { text: 'c' }], () => field(0)],
        ['คำใบ้ที่ 1', [{ text: 'b' }, { text: 'c' }], () => field(0)],
      ])(
        'should remove %s and go to a part beside it',
        async (name, left, find) => {
          renderList('a', 'b', 'c');

          await userEvent.click(button(`ลบ${name}`));

          expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith(left);
          expect(document.activeElement).toBe(find());
        },
      );

      it('should go to the button that adds after the last part is removed', async () => {
        renderList('a');

        await userEvent.click(button('ลบคำใบ้ที่ 1'));

        expect(document.activeElement).toBe(button('เพิ่มคำใบ้'));
      });
    });
  });
});
