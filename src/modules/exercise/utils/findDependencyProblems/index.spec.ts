import { describe, expect, it } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';
import type { ExerciseOf } from 'modules/api/types';
import findDependencyProblems from '.';

const exercise: ExerciseOf<ExerciseKind.FunctionalDependencies> = {
  kind: ExerciseKind.FunctionalDependencies,
  dependencies: [{ determinants: ['guest_id'], dependent: '' }],
  wordBank: ['name', 'room_id', 'stay_date'],
  showsGaps: false,
};
const find = (dependencies: { determinants: string[]; dependent: string }[]) =>
  findDependencyProblems({ exercise, dependencies });

describe('findDependencyProblems()', () => {
  it('should accept the same determinants for two columns', () => {
    const found = find([
      { determinants: ['guest_id'], dependent: 'name' },
      { determinants: ['guest_id'], dependent: 'room_id' },
    ]);

    expect(found).toEqual({ unfit: [], empty: [] });
  });

  it('should accept a column that determines itself, as the server does', () => {
    const found = find([{ determinants: ['name'], dependent: 'name' }]);

    expect(found).toEqual({ unfit: [], empty: [] });
  });

  it('should accept two unfinished dependencies that look alike', () => {
    const found = find([
      { determinants: ['name', ''], dependent: 'room_id' },
      { determinants: ['name', ''], dependent: 'room_id' },
    ]);

    expect(found.unfit).toEqual([]);
  });

  it('should name a list of dependencies without any', () => {
    expect(find([]).empty).toEqual([
      { control: 'add-dependency', message: 'ยังไม่มี dependency' },
    ]);
  });

  it('should name each empty part', () => {
    const found = find([
      { determinants: ['guest_id', ''], dependent: '' },
      { determinants: [], dependent: 'name' },
    ]);

    expect(found.empty).toEqual([
      {
        control: 'dependency-0-determinant-1',
        message: 'dependency ที่ 1 ยังไม่ได้เลือกตัวกำหนดที่ 2',
      },
      {
        control: 'dependency-0-dependent',
        message: 'dependency ที่ 1 ยังไม่ได้เลือกคอลัมน์ที่ถูกกำหนด',
      },
      {
        control: 'dependency-1-add-determinant',
        message: 'dependency ที่ 2 ยังไม่มีตัวกำหนด',
      },
    ]);
  });

  it('should refuse a determinant used twice in one dependency', () => {
    const found = find([{ determinants: ['name', 'name'], dependent: '' }]);

    expect(found.unfit).toEqual([
      {
        control: 'dependency-0-determinant-1',
        message: 'dependency ที่ 1 ใช้ตัวกำหนด name ซ้ำ',
      },
    ]);
  });

  it('should refuse a dependency made twice, in any order', () => {
    const found = find([
      { determinants: ['name', 'room_id'], dependent: 'stay_date' },
      { determinants: ['room_id', 'name'], dependent: 'stay_date' },
    ]);

    expect(found.unfit).toEqual([
      {
        control: 'dependency-1',
        message: 'dependency ที่ 2 ซ้ำกับ dependency ที่ 1',
      },
    ]);
  });

  it('should report a repeat on the one with fewer given parts', () => {
    const made = { determinants: ['guest_id'], dependent: 'name' };

    const found = findDependencyProblems({
      exercise: {
        ...exercise,
        dependencies: [{ determinants: [''], dependent: '' }, made],
        showsGaps: true,
      },
      dependencies: [made, made, made],
    });

    expect(found.unfit).toEqual([
      {
        control: 'dependency-0',
        message: 'dependency ที่ 1 ซ้ำกับ dependency ที่ 2',
      },
      {
        control: 'dependency-2',
        message: 'dependency ที่ 3 ซ้ำกับ dependency ที่ 2',
      },
    ]);
  });

  it.each`
    condition                  | first    | second        | answered      | control
    ${'the one given fewer'}   | ${['a']} | ${['a', 'b']} | ${['a', 'b']} | ${'dependency-0'}
    ${'the later of two same'} | ${['a']} | ${['a']}      | ${['a']}      | ${'dependency-1'}
  `(
    'should report a repeat of two given ones on $condition',
    ({ first, second, answered, control }) => {
      const made = { determinants: answered, dependent: 'x' };

      const found = findDependencyProblems({
        exercise: {
          ...exercise,
          dependencies: [
            { determinants: first, dependent: 'x' },
            { determinants: second, dependent: 'x' },
          ],
        },
        dependencies: [made, made],
      });

      expect(found.unfit).toEqual([expect.objectContaining({ control })]);
    },
  );

  it('should accept a given column in a gap, as the server does', () => {
    const found = findDependencyProblems({
      exercise: { ...exercise, showsGaps: true },
      dependencies: [{ determinants: ['name'], dependent: 'guest_id' }],
    });

    expect(found.unfit).toEqual([]);
  });

  it.each`
    condition        | dependency                                        | control
    ${'determinant'} | ${{ determinants: ['phone'], dependent: '' }}     | ${'dependency-0-determinant-0'}
    ${'dependent'}   | ${{ determinants: ['name'], dependent: 'phone' }} | ${'dependency-0-dependent'}
  `('should refuse a $condition not offered', ({ dependency, control }) => {
    expect(find([dependency]).unfit).toEqual([
      { control, message: 'dependency ที่ 1 ใช้คำที่ไม่มีในรายการ' },
    ]);
  });
});
