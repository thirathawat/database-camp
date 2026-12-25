import { describe, expect, it } from 'vitest';
import holdsGiven from '.';

const given = [{ name: 'guest', isPrimaryKey: true, note: '' }, { name: '' }];

describe('holdsGiven()', () => {
  it.each`
    condition                   | answer                                                                               | showsGaps | holds
    ${'the same parts'}         | ${given}                                                                             | ${true}   | ${true}
    ${'filled empty parts'}     | ${[{ name: 'guest', isPrimaryKey: true, note: 'x' }, { name: 'stay' }]}              | ${true}   | ${true}
    ${'added parts'}            | ${[{ name: 'guest', isPrimaryKey: true, note: '' }, { name: '' }, { name: 'stay' }]} | ${false}  | ${true}
    ${'added parts and gaps'}   | ${[{ name: 'guest', isPrimaryKey: true, note: '' }, { name: '' }, { name: 'stay' }]} | ${true}   | ${false}
    ${'another given text'}     | ${[{ name: 'room', isPrimaryKey: true, note: '' }, { name: '' }]}                    | ${false}  | ${false}
    ${'a given mark missing'}   | ${[{ name: 'guest', isPrimaryKey: false, note: '' }, { name: '' }]}                  | ${false}  | ${false}
    ${'a given part elsewhere'} | ${[{ name: '' }, { name: 'guest', isPrimaryKey: true, note: '' }]}                   | ${false}  | ${false}
    ${'no parts at all'}        | ${[]}                                                                                | ${false}  | ${false}
  `(
    'should report $holds for $condition with gaps $showsGaps',
    ({ answer, showsGaps, holds }) => {
      expect(holdsGiven({ given, answer, showsGaps })).toBe(holds);
    },
  );
});
