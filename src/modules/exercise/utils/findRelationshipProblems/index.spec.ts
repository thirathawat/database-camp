import { describe, expect, it } from 'vitest';
import { Cardinality } from 'modules/api/constants';
import findRelationshipProblems from '.';

describe('findRelationshipProblems()', () => {
  it('should not count unfinished pairs as repeats', () => {
    const found = findRelationshipProblems({
      tables: [{ name: 'guest', columns: [] }],
      relationships: [
        { from: 'guest', to: '', cardinality: '' },
        { from: 'guest', to: '', cardinality: '' },
      ],
    });

    expect(found.unfit).toEqual([]);
    expect(found.empty).toHaveLength(4);
  });
  it('should refuse a pair related twice, in either direction', () => {
    const found = findRelationshipProblems({
      tables: [
        { name: 'guest', columns: [] },
        { name: 'stay', columns: [] },
      ],
      relationships: [
        { from: 'guest', to: 'stay', cardinality: Cardinality.OneToMany },
        { from: 'stay', to: 'guest', cardinality: Cardinality.OneToOne },
      ],
    });

    expect(found.unfit).toEqual([
      {
        control: 'relationship-1',
        message: 'ความสัมพันธ์ที่ 2 เชื่อมตารางคู่เดียวกับความสัมพันธ์ที่ 1',
      },
    ]);
  });
});
