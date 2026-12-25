import { describe, expect, it } from 'vitest';
import findSelectionProblems from '.';

const parts = [
  { key: 'Attribute', control: 'item-0', name: '"Attribute"' },
  { key: 'Relation', control: 'item-1', name: '"Relation"' },
];
const offered = ['Column', 'Table'];

describe('findSelectionProblems()', () => {
  it('should accept one text for two parts', () => {
    const chosen = [
      { key: 'Attribute', text: 'Column' },
      { key: 'Relation', text: 'Column' },
    ];

    expect(findSelectionProblems({ parts, offered, chosen })).toEqual({
      unfit: [],
      empty: [],
    });
  });

  it('should name each part that is empty or missing', () => {
    const chosen = [{ key: 'Attribute', text: '' }];

    expect(findSelectionProblems({ parts, offered, chosen })).toEqual({
      unfit: [],
      empty: [
        {
          control: 'item-0',
          message: 'ยังไม่ได้เลือกคำตอบของ "Attribute"',
        },
        { control: 'item-1', message: 'ยังไม่ได้เลือกคำตอบของ "Relation"' },
      ],
    });
  });

  it.each`
    condition                  | entry                                  | problem
    ${'an unknown part'}       | ${{ key: 'Row', text: 'Table' }}       | ${{ control: '', message: 'คำตอบมีส่วนที่ไม่อยู่ในคำถามนี้' }}
    ${'a part answered twice'} | ${{ key: 'Attribute', text: 'Table' }} | ${{ control: 'item-0', message: '"Attribute" มีคำตอบซ้ำ' }}
    ${'a text not offered'}    | ${{ key: 'Relation', text: 'Index' }}  | ${{ control: 'item-1', message: '"Relation" เลือกคำที่ไม่มีในรายการ' }}
  `('should refuse $condition', ({ entry, problem }) => {
    const chosen = [{ key: 'Attribute', text: 'Column' }, entry];

    expect(findSelectionProblems({ parts, offered, chosen }).unfit).toEqual([
      problem,
    ]);
  });
});
