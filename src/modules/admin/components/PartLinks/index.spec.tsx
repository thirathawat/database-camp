import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

describe('<PartLinks />', async () => {
  const onReorderSpy = vi.fn();

  const { default: PartLinks } = await import('.');

  const Page = () => {
    const [ids, setIds] = useState(['a', 'b', 'c']);
    const handleReorder = (next: { id: string }[]) => {
      onReorderSpy(next.map(({ id }) => id));
      setIds(next.map(({ id }) => id));
    };
    return (
      <PartLinks
        parts={ids.map((id) => ({
          id,
          title: `ชื่อ ${id}`,
          detail: 'จับคู่',
          to: `/parts/${id}`,
        }))}
        nameOf={(number) => `กิจกรรมที่ ${number}`}
        onReorder={handleReorder}
      />
    );
  };
  const renderLinks = () => render(<Page />, { wrapper: MemoryRouter });
  const button = (name: string) => screen.getByRole('button', { name });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should lead to each part in order', () => {
        renderLinks();

        expect(
          screen
            .getAllByRole('link')
            .map((link) => [link.textContent, link.getAttribute('href')]),
        ).toEqual([
          ['1. ชื่อ a จับคู่', '/parts/a'],
          ['2. ชื่อ b จับคู่', '/parts/b'],
          ['3. ชื่อ c จับคู่', '/parts/c'],
        ]);
      });

      it('should offer only the moves that there are', () => {
        renderLinks();

        expect(
          screen
            .getAllByRole('button')
            .map((move) => move.getAttribute('aria-label')),
        ).toEqual([
          'เลื่อนกิจกรรมที่ 1 ลง',
          'เลื่อนกิจกรรมที่ 2 ขึ้น',
          'เลื่อนกิจกรรมที่ 2 ลง',
          'เลื่อนกิจกรรมที่ 3 ขึ้น',
        ]);
      });
    });

    describe('event', () => {
      it.each([
        ['เลื่อนกิจกรรมที่ 3 ขึ้น', ['a', 'c', 'b'], 'เลื่อนกิจกรรมที่ 2 ขึ้น', 2],
        ['เลื่อนกิจกรรมที่ 1 ลง', ['b', 'a', 'c'], 'เลื่อนกิจกรรมที่ 2 ลง', 2],
        ['เลื่อนกิจกรรมที่ 2 ขึ้น', ['b', 'a', 'c'], 'เลื่อนกิจกรรมที่ 1 ลง', 1],
        ['เลื่อนกิจกรรมที่ 2 ลง', ['a', 'c', 'b'], 'เลื่อนกิจกรรมที่ 3 ขึ้น', 3],
      ])(
        'should move with "%s", say so and stay with the part',
        async (name, order, next, place) => {
          renderLinks();

          await userEvent.click(button(name));

          expect(onReorderSpy).toHaveBeenCalledExactlyOnceWith(order);
          expect(document.activeElement).toBe(button(next));
          expect(screen.getByRole('status').textContent).toMatch(
            new RegExp(`^ย้าย “ชื่อ .” ไปลำดับที่ ${place} แล้ว$`),
          );
        },
      );
    });
  });
});
