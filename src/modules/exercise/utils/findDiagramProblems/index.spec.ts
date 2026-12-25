import { describe, expect, it } from 'vitest';
import { Cardinality, ExerciseKind } from 'modules/api/constants';
import type { Column, ExerciseOf, Relationship } from 'modules/api/types';
import findDiagramProblems from '.';

const exercise: ExerciseOf<ExerciseKind.Diagram> = {
  kind: ExerciseKind.Diagram,
  start: { tables: [], relationships: [] },
  tables: ['guest', 'stay'],
  columns: ['guest_id', 'stay_id'],
  showsGaps: false,
};
const column = (name: string): Column => ({
  name,
  isPrimaryKey: false,
  isForeignKey: false,
});
const table = (name: string, ...columns: string[]) => ({
  name,
  columns: columns.map(column),
});
const link = (from: string, to: string): Relationship => ({
  from,
  to,
  cardinality: Cardinality.OneToMany,
});
const find = (
  tables: ReturnType<typeof table>[],
  relationships: Relationship[] = [],
) => findDiagramProblems({ exercise, diagram: { tables, relationships } });

describe('findDiagramProblems()', () => {
  it('should accept a column name in two tables and a table related to itself', () => {
    const found = find(
      [table('guest', 'guest_id'), table('stay', 'guest_id')],
      [link('guest', 'stay'), link('stay', 'stay')],
    );

    expect(found).toEqual({ unfit: [], empty: [] });
  });

  it('should accept a table without columns, as the server does', () => {
    expect(find([table('guest')])).toEqual({ unfit: [], empty: [] });
  });

  it('should name a diagram without tables', () => {
    expect(find([]).empty).toEqual([
      { control: 'add-table', message: 'ยังไม่มีตาราง' },
    ]);
  });

  it('should name each empty part', () => {
    const found = find(
      [table('guest', ''), table('')],
      [{ from: '', to: '', cardinality: '' }],
    );

    expect(found.empty).toEqual([
      {
        control: 'table-0-column-0',
        message: 'guest ยังไม่ได้เลือกชื่อคอลัมน์ที่ 1',
      },
      {
        control: 'table-1-name',
        message: 'ยังไม่ได้เลือกชื่อของตารางที่ 2',
      },
      {
        control: 'relationship-0-from',
        message: 'ความสัมพันธ์ที่ 1 ยังไม่ได้เลือกตารางแรก',
      },
      {
        control: 'relationship-0-cardinality',
        message: 'ความสัมพันธ์ที่ 1 ยังไม่ได้เลือกชนิดความสัมพันธ์',
      },
      {
        control: 'relationship-0-to',
        message: 'ความสัมพันธ์ที่ 1 ยังไม่ได้เลือกตารางที่สอง',
      },
    ]);
  });

  it('should refuse a repeated table and a repeated column', () => {
    const found = find([
      table('guest', 'guest_id', 'guest_id'),
      table('guest'),
    ]);

    expect(found.unfit).toEqual([
      {
        control: 'table-0-column-1',
        message: 'guest มีคอลัมน์ guest_id ซ้ำ',
      },
      { control: 'table-1-name', message: 'มีตาราง guest ซ้ำ' },
    ]);
  });

  it('should refuse a pair related twice, in any direction', () => {
    const found = find(
      [table('guest'), table('stay')],
      [link('guest', 'stay'), link('stay', 'guest')],
    );

    expect(found.unfit).toEqual([
      {
        control: 'relationship-1',
        message: 'ความสัมพันธ์ที่ 2 เชื่อมตารางคู่เดียวกับความสัมพันธ์ที่ 1',
      },
    ]);
  });

  it('should refuse a relationship to a table that is not there', () => {
    const found = find([table('guest')], [link('guest', 'stay')]);

    expect(found.unfit).toEqual([
      {
        control: 'relationship-0-to',
        message: 'ความสัมพันธ์ที่ 1 ใช้ตาราง stay ซึ่งไม่มีในแผนภาพ',
      },
    ]);
  });

  it('should refuse names that are not offered', () => {
    const found = find([table('room', 'phone')]);

    expect(found.unfit).toEqual([
      { control: 'table-0-name', message: 'ตาราง room ไม่มีในรายการ' },
      {
        control: 'table-0-column-0',
        message: 'room ใช้คอลัมน์ phone ซึ่งไม่มีในรายการ',
      },
    ]);
  });
});
