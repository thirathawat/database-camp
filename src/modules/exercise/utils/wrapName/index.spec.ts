import { describe, expect, it } from 'vitest';
import wrapName from '.';

describe('wrapName()', () => {
  it.each`
    name                      | maxLength | lines
    ${'guest'}                | ${10}     | ${['guest']}
    ${'room_reservation_log'} | ${12}     | ${['room_', 'reservation_', 'log']}
    ${'abcdefghij'}           | ${4}      | ${['abcd', 'efgh', 'ij']}
    ${'member_book'}          | ${20}     | ${['member_book']}
  `('should fit $name into $maxLength', ({ name, maxLength, lines }) => {
    expect(wrapName({ name, maxLength })).toEqual(lines);
  });
});
