import { describe, expect, it } from 'vitest';
import getEarlierPlaces from '.';

describe('getEarlierPlaces()', () => {
  it.each`
    place | earlier
    ${3}  | ${[2, 1, 0]}
    ${0}  | ${[]}
  `(
    'should list the places before $place, nearest first',
    ({ place, earlier }) => {
      expect(getEarlierPlaces(place)).toEqual(earlier);
    },
  );
});
