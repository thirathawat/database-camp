import { describe, expect, it } from 'vitest';
import { ExerciseKind, Flaw } from 'modules/api/constants';
import type { Answer, Exercise } from 'modules/api/types';
import checkAnswer from '.';

const matching: Exercise = {
  kind: ExerciseKind.Matching,
  lefts: ['Attribute', 'Relation'],
  rights: ['Column', 'Table'],
};
const pairs = (first: string, second: string): Answer => ({
  kind: ExerciseKind.Matching,
  pairs: [
    { left: 'Attribute', right: first },
    { left: 'Relation', right: second },
  ],
});
const diagram: Exercise = {
  kind: ExerciseKind.Diagram,
  start: {
    tables: [
      {
        name: 'guest',
        columns: [
          { name: 'guest_id', isPrimaryKey: false, isForeignKey: false },
        ],
      },
    ],
    relationships: [],
  },
  tables: [],
  columns: [],
  showsGaps: false,
};

describe('checkAnswer()', () => {
  it.each`
    condition             | answer                      | status
    ${'nothing chosen'}   | ${pairs('', '')}            | ${'UNANSWERED'}
    ${'one part chosen'}  | ${pairs('Column', '')}      | ${'PARTIAL'}
    ${'everything'}       | ${pairs('Column', 'Table')} | ${'COMPLETE'}
    ${'a refused choice'} | ${pairs('Index', '')}       | ${'UNFIT'}
  `('should be $status with $condition', ({ answer, status }) => {
    expect(checkAnswer({ exercise: matching, answer }).status).toBe(status);
  });

  it('should list what has to be corrected before what is empty', () => {
    const { problems } = checkAnswer({
      exercise: matching,
      answer: pairs('', 'Index'),
    });

    expect(problems.map((problem) => problem.control)).toEqual([
      'item-1',
      'item-0',
    ]);
  });

  it.each`
    exercise                                                                                             | answer                                                         | name
    ${{ kind: 'MATCHING', lefts: ['Relation'], rights: ['Table'] }}                                      | ${{ kind: 'MATCHING', pairs: [] }}                             | ${'"Relation"'}
    ${{ kind: 'COMPLETION', blanks: [{ id: 'key', before: 'A', after: 'key' }], wordBank: ['primary'] }} | ${{ kind: 'COMPLETION', blanks: [{ id: 'key', text: '' }] }}   | ${'ช่องว่างที่ 1'}
    ${{ kind: 'GROUPING', groups: ['Entity'], items: ['Guest'] }}                                        | ${{ kind: 'GROUPING', items: [{ item: 'Guest', group: '' }] }} | ${'"Guest"'}
  `('should name the empty part $name', ({ exercise, answer, name }) => {
    expect(checkAnswer({ exercise, answer }).problems[0]?.message).toBe(
      `ยังไม่ได้เลือกคำตอบของ ${name}`,
    );
  });

  it('should be unanswered without a chosen option', () => {
    const check = checkAnswer({
      exercise: {
        kind: ExerciseKind.MultipleChoice,
        options: [{ id: 'a', text: 'Guest' }],
        choosesSeveral: false,
      },
      answer: { kind: ExerciseKind.MultipleChoice, optionIds: [] },
    });

    expect(check.status).toBe('UNANSWERED');
  });

  it('should be unanswered when a diagram has nothing added or marked', () => {
    const check = checkAnswer({
      exercise: diagram,
      answer: { kind: ExerciseKind.Diagram, diagram: diagram.start },
    });

    expect(check).toEqual({
      status: 'UNANSWERED',
      problems: [
        {
          control: '',
          message: 'ยังไม่ได้เพิ่มหรือกำหนดอะไรในคำตอบ',
        },
      ],
    });
  });

  it('should be complete once a mark is set in a diagram without empty parts', () => {
    const check = checkAnswer({
      exercise: diagram,
      answer: {
        kind: ExerciseKind.Diagram,
        diagram: {
          tables: [
            {
              name: 'guest',
              columns: [
                { name: 'guest_id', isPrimaryKey: true, isForeignKey: false },
              ],
            },
          ],
          relationships: [],
        },
      },
    });

    expect(check).toEqual({ status: 'COMPLETE', problems: [] });
  });

  it('should be unanswered for a review with nothing chosen', () => {
    const check = checkAnswer({
      exercise: { kind: ExerciseKind.PeerReview, diagramActivityId: 'draw' },
      answer: { kind: ExerciseKind.PeerReview, submissionId: 's1' },
    });

    expect(check).toEqual({
      status: 'UNANSWERED',
      problems: [
        {
          control: 'flaw-0',
          message: 'ยังไม่ได้เลือกข้อผิดพลาดที่พบ หรือ "ไม่พบข้อผิดพลาด"',
        },
      ],
    });
  });

  it('should be complete for a review that names no flaw', () => {
    const check = checkAnswer({
      exercise: { kind: ExerciseKind.PeerReview, diagramActivityId: 'draw' },
      answer: {
        kind: ExerciseKind.PeerReview,
        submissionId: 's1',
        flaws: [],
      },
    });

    expect(check).toEqual({ status: 'COMPLETE', problems: [] });
  });

  it('should refuse a flaw named twice', () => {
    const check = checkAnswer({
      exercise: { kind: ExerciseKind.PeerReview, diagramActivityId: 'draw' },
      answer: {
        kind: ExerciseKind.PeerReview,
        submissionId: 's1',
        flaws: [Flaw.WrongKey, Flaw.WrongKey],
      },
    });

    expect(check.status).toBe('UNFIT');
  });

  it('should refuse an answer of another kind', () => {
    const check = checkAnswer({
      exercise: matching,
      answer: { kind: ExerciseKind.Grouping, items: [] },
    });

    expect(check).toEqual({
      status: 'UNFIT',
      problems: [{ control: '', message: 'คำตอบไม่ตรงกับชนิดของแบบฝึกหัด' }],
    });
  });

  it('should check dependencies', () => {
    const check = checkAnswer({
      exercise: {
        kind: ExerciseKind.FunctionalDependencies,
        dependencies: [],
        wordBank: ['name'],
        showsGaps: false,
      },
      answer: {
        kind: ExerciseKind.FunctionalDependencies,
        dependencies: [],
      },
    });

    expect(check.status).toBe('UNANSWERED');
    expect(check.problems[0]?.message).toBe('ยังไม่มี dependency');
  });
});
