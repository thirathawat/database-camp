import { useState } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { AuthoredDiagrams } from './types';

describe('<DiagramEditor />', async () => {
  const onChangeSpy = vi.fn<(diagrams: AuthoredDiagrams) => void>();

  const { default: DiagramEditor } = await import('.');

  const column = (name: string) => ({
    name,
    isPrimaryKey: true,
    isForeignKey: false,
  });
  const course = { name: 'course', columns: [column('id')] };
  const room = { name: 'room', columns: [column('no')] };
  const link = { from: 'course', to: 'room', cardinality: 'ONE_TO_MANY' };
  const solution = { tables: [course, room], relationships: [link] };
  const given = { tables: [course], relationships: [] };

  const Page = ({ canGive }: { canGive: boolean }) => {
    const [value, setValue] = useState<AuthoredDiagrams>({ solution, given });
    return (
      <>
        <DiagramEditor
          path="solution"
          solution={value.solution}
          given={canGive ? value.given : undefined}
          onChange={(next) => {
            onChangeSpy(next);
            setValue(next);
          }}
          errorOf={(path) => `ผิดที่ ${path}`}
        />
        <button
          type="button"
          onClick={() =>
            setValue({ solution: { ...solution, tables: [room] }, given })
          }
        >
          ฉบับล่าสุด
        </button>
      </>
    );
  };
  const renderEditor = ({ canGive = true } = {}) =>
    render(<Page canGive={canGive} />);
  const nameField = (number: number) =>
    screen.getByRole<HTMLInputElement>('textbox', {
      name: `ชื่อของตารางที่ ${number}`,
    });
  const press = (name: string) =>
    userEvent.click(screen.getByRole('button', { name }));
  const last = () => onChangeSpy.mock.lastCall?.[0];

  describe('normal behavior', () => {
    describe('display', () => {
      it.each([
        'tables',
        'tables[1].name',
        'relationships[0]',
        'relationships[0].to',
      ])('should show what is wrong with %s', (path) => {
        renderEditor();

        expect(screen.getByText(`ผิดที่ solution.${path}`)).toBeDefined();
      });
    });

    describe('event', () => {
      it('should rename a table wherever it is used', async () => {
        renderEditor();

        await userEvent.type(nameField(1), 's');

        const courses = { ...course, name: 'courses' };
        expect(last()).toEqual({
          solution: {
            tables: [courses, room],
            relationships: [{ ...link, from: 'courses' }],
          },
          given: { tables: [courses], relationships: [] },
        });
      });

      it('should not confuse tables that share a name while one is typed', async () => {
        renderEditor();

        await userEvent.clear(nameField(2));
        await userEvent.type(nameField(2), 'courses');

        const courses = { ...room, name: 'courses' };
        expect(last()).toEqual({
          solution: {
            tables: [course, courses],
            relationships: [{ ...link, to: 'courses' }],
          },
          given,
        });
      });

      it('should add an empty table and go to it', async () => {
        renderEditor();

        await press('เพิ่มตาราง');

        expect(document.activeElement).toBe(nameField(3));
        expect(last()?.solution.tables[2]).toEqual({
          name: '',
          columns: [{ name: '', isPrimaryKey: false, isForeignKey: false }],
        });
        expect(last()?.given).toEqual(given);
      });

      it('should add an empty relationship', async () => {
        renderEditor();

        await press('เพิ่มความสัมพันธ์');

        expect(last()?.solution.relationships).toEqual([
          link,
          { from: '', to: '', cardinality: '' },
        ]);
      });

      it('should ask for another table in the relationships of one that was removed', async () => {
        renderEditor();

        await press('ลบตารางที่ 1');

        expect(last()).toEqual({
          solution: {
            tables: [room],
            relationships: [{ ...link, from: '' }],
          },
          given: { tables: [], relationships: [] },
        });
      });

      it('should show another version that takes its place', async () => {
        renderEditor();
        await userEvent.type(nameField(1), 's');

        await press('ฉบับล่าสุด');

        expect(nameField(1).value).toBe('room');
      });
    });
  });

  describe('no part can be given', () => {
    describe('display', () => {
      it('should offer only the diagram itself', () => {
        renderEditor({ canGive: false });

        const table = screen.getByRole('group', { name: 'ตารางที่ 1' });
        expect(
          within(table).queryByRole('checkbox', { name: /แสดง/ }),
        ).toBeNull();
      });
    });
  });
});
