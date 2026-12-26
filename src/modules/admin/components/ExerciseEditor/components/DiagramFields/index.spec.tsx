import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import createExercise from 'modules/admin/utils/createExercise';
import { ExerciseKind } from 'modules/api/constants';
import type { DiagramPictureProps } from 'modules/exercise/components/DiagramPicture/types';

describe('<DiagramFields />', async () => {
  const onChangeSpy = vi.fn();

  vi.doMock('modules/exercise/components/DiagramPicture', () => ({
    default: ({ diagram }: DiagramPictureProps) => (
      <output>{diagram.tables.map(({ name }) => name).join()}</output>
    ),
  }));

  const { default: DiagramFields } = await import('.');

  const exercise = createExercise(ExerciseKind.Diagram);
  const table = {
    name: '',
    columns: [{ name: '', isPrimaryKey: false, isForeignKey: false }],
  };
  const renderFields = (value = exercise) =>
    render(
      <DiagramFields
        path="exercise"
        value={value}
        onChange={onChangeSpy}
        errorOf={(path) => `ผิดที่ ${path}`}
      />,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should draw the solution', () => {
        renderFields({
          ...exercise,
          solution: { tables: [{ ...table, name: 'room' }], relationships: [] },
        });

        expect(screen.getByRole('status').textContent).toBe('room');
      });

      it.each(['solution.tables[0].name', 'decoyTables', 'decoyColumns'])(
        'should show what is wrong with %s',
        (path) => {
          renderFields();

          expect(screen.getByText(`ผิดที่ exercise.${path}`)).toBeDefined();
        },
      );
    });

    describe('event', () => {
      it.each([
        [
          'เพิ่มตาราง',
          { solution: { ...exercise.solution, tables: [table, table] } },
        ],
        ['เพิ่มตารางหลอก', { decoyTables: [''] }],
        ['เพิ่มคอลัมน์หลอก', { decoyColumns: [''] }],
      ])('should report what "%s" does', async (name, change) => {
        renderFields();

        await userEvent.click(screen.getByRole('button', { name }));

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...exercise,
          ...change,
        });
      });

      it.each([
        [
          'แสดงตารางนี้ให้ผู้เรียน',
          { given: { tables: [{ name: '', columns: [] }], relationships: [] } },
        ],
        ['แสดงช่องที่ต้องเติม', { showsGaps: false }],
      ])('should report what "%s" does to learners', async (name, change) => {
        renderFields();

        await userEvent.click(screen.getByRole('checkbox', { name }));

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...exercise,
          ...change,
        });
      });
    });
  });
});
