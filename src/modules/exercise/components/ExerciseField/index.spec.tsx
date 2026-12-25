import { render, screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Cardinality, ExerciseKind, Flaw } from 'modules/api/constants';
import type { Answer, Exercise, Submission } from 'modules/api/types';
import type { AnswerProblem } from 'modules/exercise/types';
import checkAnswer from 'modules/exercise/utils/checkAnswer';
import createAnswer from 'modules/exercise/utils/createAnswer';
import focusProblem from 'modules/exercise/utils/focusProblem';
import ExerciseField from '.';

const onAnswerChangeSpy = vi.fn<(answer: Answer) => void>();

interface HarnessProps {
  exercise: Exercise;
  submission?: Submission;
  disabled?: boolean;
}

/** Keeps the answer, as a page does. */
function Harness({ exercise, submission, disabled }: HarnessProps) {
  const [answer, setAnswer] = useState(() =>
    createAnswer({ exercise, submissionId: submission?.id }),
  );
  const handleAnswerChange = (next: Answer) => {
    onAnswerChangeSpy(next);
    setAnswer(next);
  };
  return (
    <ExerciseField
      id="q1"
      exercise={exercise}
      answer={answer}
      submission={submission}
      disabled={disabled}
      onAnswerChange={handleAnswerChange}
    />
  );
}

const lastAnswer = () => onAnswerChangeSpy.mock.lastCall?.[0];

/** Moves with Tab until the control with the name has the focus. */
const tabTo = async (user: UserEvent, role: string, name: string) => {
  const target = screen.getByRole(role, { name });
  for (let count = 0; count < 40; count += 1) {
    if (document.activeElement === target) {
      return target;
    }
    await user.tab();
  }
  throw new Error(`Tab never reaches ${name}`);
};
const pick = async (user: UserEvent, name: string, option: string) => {
  await user.selectOptions(await tabTo(user, 'combobox', name), option);
};
const press = async (user: UserEvent, name: string, key = '{Enter}') => {
  await tabTo(user, 'button', name);
  await user.keyboard(key);
};
const focused = () => document.activeElement;

/** Renders an answer and goes to the first thing that the check finds. */
const goToFirstProblem = (exercise: Exercise, answer: Answer) => {
  render(
    <ExerciseField
      id="q1"
      exercise={exercise}
      answer={answer}
      onAnswerChange={onAnswerChangeSpy}
    />,
  );
  const [problem] = checkAnswer({ exercise, answer }).problems;
  focusProblem({ id: 'q1', problem: problem as AnswerProblem });
};

/** What the controls hold: the chosen texts and the names of checked boxes. */
const shown = () => ({
  chosen: screen
    .queryAllByRole<HTMLSelectElement>('combobox')
    .map((list) => list.value),
  checked: [
    ...document.querySelectorAll<HTMLInputElement>('input:checked'),
  ].map(
    (box) => box.getAttribute('aria-label') ?? box.labels?.[0]?.textContent,
  ),
});

const column = (name: string) => ({
  name,
  isPrimaryKey: false,
  isForeignKey: false,
});
const options = [
  { id: 'a', text: 'Guest' },
  { id: 'b', text: 'Room' },
];
const oneChoice: Exercise = {
  kind: ExerciseKind.MultipleChoice,
  options,
  choosesSeveral: false,
};
const matching: Exercise = {
  kind: ExerciseKind.Matching,
  lefts: ['Attribute', 'Relation'],
  rights: ['Column', 'Table'],
};
const completion: Exercise = {
  kind: ExerciseKind.Completion,
  blanks: [
    { id: '1', before: 'A', after: 'key' },
    { id: '2', before: 'B', after: 'key' },
  ],
  wordBank: ['foreign', 'primary'],
};
const grouping: Exercise = {
  kind: ExerciseKind.Grouping,
  groups: ['Entity', 'Relationship'],
  items: ['Books', 'Lends'],
};
const determine: Exercise = {
  kind: ExerciseKind.FunctionalDependencies,
  dependencies: [{ determinants: ['id', ''], dependent: '' }],
  wordBank: ['day', 'name'],
  showsGaps: true,
};
const relate: Exercise = {
  kind: ExerciseKind.Diagram,
  start: {
    tables: [
      { name: '', columns: [column('')] },
      { name: '', columns: [] },
    ],
    relationships: [{ from: '', to: '', cardinality: '' }],
  },
  tables: ['guest', 'stay'],
  columns: ['guest_id', 'name'],
  showsGaps: true,
};
const review: Exercise = {
  kind: ExerciseKind.PeerReview,
  diagramActivityId: 'draw',
};

const chosen = (...optionIds: string[]): Answer => ({
  kind: ExerciseKind.MultipleChoice,
  optionIds,
});
const matched = (first: string, second: string): Answer => ({
  kind: ExerciseKind.Matching,
  pairs: [
    { left: 'Attribute', right: first },
    { left: 'Relation', right: second },
  ],
});
const completed = (first: string, second: string): Answer => ({
  kind: ExerciseKind.Completion,
  blanks: [
    { id: '1', text: first },
    { id: '2', text: second },
  ],
});
const grouped = (first: string, second: string): Answer => ({
  kind: ExerciseKind.Grouping,
  items: [
    { item: 'Books', group: first },
    { item: 'Lends', group: second },
  ],
});
const determined = (
  ...dependencies: [determinants: string[], dependent: string][]
): Answer => ({
  kind: ExerciseKind.FunctionalDependencies,
  dependencies: dependencies.map(([determinants, dependent]) => ({
    determinants,
    dependent,
  })),
});
const drawn = (
  tables: [name: string, ...columns: string[]][],
  relationships: [from: string, to: string, cardinality?: Cardinality][] = [],
): Answer => ({
  kind: ExerciseKind.Diagram,
  diagram: {
    tables: tables.map(([name, ...names]) => ({
      name,
      columns: names.map(column),
    })),
    relationships: relationships.map(([from, to, cardinality]) => ({
      from,
      to,
      cardinality: cardinality ?? '',
    })),
  },
});

const diagramFromNothing: Exercise = {
  kind: ExerciseKind.Diagram,
  start: { tables: [], relationships: [] },
  tables: ['guest', 'stay'],
  columns: ['guest_id', 'stay_id'],
  showsGaps: false,
};

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      disconnect = vi.fn();
    },
  );
});

describe('<ExerciseField />', () => {
  describe('multiple choice with one answer', () => {
    describe('event', () => {
      it('should say that one is chosen and choose with the arrow keys', async () => {
        const user = userEvent.setup();
        render(
          <Harness
            exercise={{
              kind: ExerciseKind.MultipleChoice,
              options: [
                { id: 'a', text: 'Guest' },
                { id: 'b', text: 'Room' },
              ],
              choosesSeveral: false,
            }}
          />,
        );

        await user.tab();
        await user.keyboard(' ');
        await user.keyboard('{ArrowDown}');

        expect(
          screen.getByRole('group', { name: 'เลือกคำตอบเดียว' }),
        ).toBeDefined();
        expect(lastAnswer()).toEqual({
          kind: 'MULTIPLE_CHOICE',
          optionIds: ['b'],
        });
      });
    });
  });

  describe('multiple choice with several answers', () => {
    describe('event', () => {
      it('should choose and drop options with the space key', async () => {
        const user = userEvent.setup();
        render(
          <Harness
            exercise={{
              kind: ExerciseKind.MultipleChoice,
              options: [
                { id: 'a', text: 'Guest' },
                { id: 'b', text: 'Room' },
              ],
              choosesSeveral: true,
            }}
          />,
        );

        await user.tab();
        await user.keyboard(' ');
        await user.tab();
        await user.keyboard(' ');
        await user.tab({ shift: true });
        await user.keyboard(' ');

        expect(
          screen.getByRole('group', { name: 'เลือกได้มากกว่าหนึ่งข้อ' }),
        ).toBeDefined();
        expect(lastAnswer()).toEqual({
          kind: 'MULTIPLE_CHOICE',
          optionIds: ['b'],
        });
      });
    });
  });

  describe('matching', () => {
    describe('event', () => {
      it('should give each item on the left a list of the right', async () => {
        const user = userEvent.setup();
        render(
          <Harness
            exercise={{
              kind: ExerciseKind.Matching,
              lefts: ['Attribute', 'Relation'],
              rights: ['Column', 'Table'],
            }}
          />,
        );

        await pick(user, 'Attribute', 'Column');
        await pick(user, 'Relation', 'Column');

        expect(lastAnswer()).toEqual({
          kind: 'MATCHING',
          pairs: [
            { left: 'Attribute', right: 'Column' },
            { left: 'Relation', right: 'Column' },
          ],
        });
      });
    });
  });

  describe('completion', () => {
    describe('event', () => {
      it('should give each blank a list of the word bank in its sentence', async () => {
        const user = userEvent.setup();
        render(
          <Harness
            exercise={{
              kind: ExerciseKind.Completion,
              blanks: [{ id: 'key', before: 'A', after: 'key names a row.' }],
              wordBank: ['foreign', 'primary'],
            }}
          />,
        );

        await pick(user, 'ช่องว่างที่ 1: A ___ key names a row.', 'primary');

        expect(lastAnswer()).toEqual({
          kind: 'COMPLETION',
          blanks: [{ id: 'key', text: 'primary' }],
        });
      });
    });
  });

  describe('grouping', () => {
    describe('event', () => {
      it('should give each item a list of the groups', async () => {
        const user = userEvent.setup();
        render(
          <Harness
            exercise={{
              kind: ExerciseKind.Grouping,
              groups: ['Entity', 'Relationship'],
              items: ['Books'],
            }}
          />,
        );

        await pick(user, 'Books', 'Relationship');

        expect(lastAnswer()).toEqual({
          kind: 'GROUPING',
          items: [{ item: 'Books', group: 'Relationship' }],
        });
      });
    });
  });

  describe('functional dependencies', () => {
    describe('event', () => {
      it('should add, fill and remove parts and keep the focus', async () => {
        const user = userEvent.setup();
        render(
          <Harness
            exercise={{
              kind: ExerciseKind.FunctionalDependencies,
              dependencies: [{ determinants: ['guest_id'], dependent: '' }],
              wordBank: ['name', 'stay_date'],
              showsGaps: false,
            }}
          />,
        );

        await press(user, 'เพิ่มตัวกำหนดใน dependency ที่ 1');
        expect(focused()).toBe(
          screen.getByRole('combobox', {
            name: 'dependency ที่ 1, ตัวกำหนดที่ 2',
          }),
        );
        await pick(user, 'dependency ที่ 1, ตัวกำหนดที่ 2', 'stay_date');
        await pick(user, 'dependency ที่ 1, คอลัมน์ที่ถูกกำหนด', 'name');
        await press(user, 'เพิ่ม dependency');
        expect(focused()).toBe(
          screen.getByRole('combobox', {
            name: 'dependency ที่ 2, ตัวกำหนดที่ 1',
          }),
        );
        await press(user, 'ลบ dependency ที่ 2');

        expect(focused()).toBe(
          screen.getByRole('combobox', {
            name: 'dependency ที่ 1, ตัวกำหนดที่ 2',
          }),
        );
        await press(user, 'ลบตัวกำหนดที่ 2 ของ dependency ที่ 1');
        expect(focused()).toBe(
          screen.getByRole('button', {
            name: 'เพิ่มตัวกำหนดใน dependency ที่ 1',
          }),
        );
        expect(lastAnswer()).toEqual({
          kind: 'FUNCTIONAL_DEPENDENCIES',
          dependencies: [{ determinants: ['guest_id'], dependent: 'name' }],
        });
      });
    });

    describe('display', () => {
      it('should not let gaps be added or removed when they are shown', () => {
        render(
          <Harness
            exercise={{
              kind: ExerciseKind.FunctionalDependencies,
              dependencies: [{ determinants: ['guest_id', ''], dependent: '' }],
              wordBank: ['name'],
              showsGaps: true,
            }}
          />,
        );

        expect(screen.queryAllByRole('button')).toEqual([]);
        expect(screen.getAllByRole('combobox')).toHaveLength(2);
      });
    });
  });

  describe('diagram from nothing', () => {
    describe('event', () => {
      it('should add two tables and a relationship, remove one and keep the focus', async () => {
        const user = userEvent.setup();
        render(<Harness exercise={diagramFromNothing} />);

        await press(user, 'เพิ่มตาราง');
        expect(focused()).toBe(
          screen.getByRole('combobox', { name: 'ชื่อตารางที่ 1' }),
        );
        await pick(user, 'ชื่อตารางที่ 1', 'guest');
        await press(user, 'เพิ่มคอลัมน์ใน guest');
        expect(focused()).toBe(
          screen.getByRole('combobox', { name: 'guest, ชื่อคอลัมน์ที่ 1' }),
        );
        await pick(user, 'guest, ชื่อคอลัมน์ที่ 1', 'guest_id');
        await tabTo(user, 'checkbox', 'guest, คอลัมน์ guest_id, Primary key');
        await user.keyboard(' ');
        await press(user, 'เพิ่มตาราง');
        await pick(user, 'ชื่อตารางที่ 2', 'stay');
        await press(user, 'เพิ่มความสัมพันธ์');
        expect(focused()).toBe(
          screen.getByRole('combobox', {
            name: 'ความสัมพันธ์ที่ 1, ตารางแรก',
          }),
        );
        await pick(user, 'ความสัมพันธ์ที่ 1, ตารางแรก', 'guest');
        await pick(user, 'ความสัมพันธ์ที่ 1, ชนิดความสัมพันธ์', 'ONE_TO_MANY');
        await pick(user, 'ความสัมพันธ์ที่ 1, ตารางที่สอง', 'stay');
        await press(user, 'ลบตาราง stay');

        expect(focused()).toBe(
          screen.getByRole('combobox', { name: 'ชื่อตารางที่ 1' }),
        );
        expect(lastAnswer()).toEqual({
          kind: 'DIAGRAM',
          diagram: {
            tables: [
              {
                name: 'guest',
                columns: [
                  { name: 'guest_id', isPrimaryKey: true, isForeignKey: false },
                ],
              },
            ],
            relationships: [
              { from: 'guest', to: '', cardinality: 'ONE_TO_MANY' },
            ],
          },
        });
      });

      it('should go to the button that adds after the only part is removed', async () => {
        const user = userEvent.setup();
        render(<Harness exercise={diagramFromNothing} />);
        await press(user, 'เพิ่มความสัมพันธ์');

        await press(user, 'ลบความสัมพันธ์ที่ 1');

        expect(focused()).toBe(
          screen.getByRole('button', { name: 'เพิ่มความสัมพันธ์' }),
        );
      });

      it('should show a renamed table as gone where it was related', async () => {
        const user = userEvent.setup();
        render(<Harness exercise={diagramFromNothing} />);
        await press(user, 'เพิ่มตาราง');
        await pick(user, 'ชื่อตารางที่ 1', 'guest');
        await press(user, 'เพิ่มความสัมพันธ์');
        await pick(user, 'ความสัมพันธ์ที่ 1, ตารางแรก', 'guest');

        await user.selectOptions(
          screen.getByRole('combobox', { name: 'ชื่อตารางที่ 1' }),
          'stay',
        );

        const first = screen.getByRole('combobox', {
          name: 'ความสัมพันธ์ที่ 1, ตารางแรก',
        }) as HTMLSelectElement;
        expect(first.value).toBe('guest');
        expect(first.selectedOptions[0]?.textContent).toBe('guest (ไม่มีตารางนี้)');
      });
    });
  });

  describe('diagram with given parts', () => {
    describe('display', () => {
      it('should fix the given names and marks and leave the rest to do', () => {
        render(
          <Harness
            exercise={{
              ...diagramFromNothing,
              start: {
                tables: [
                  {
                    name: 'guest',
                    columns: [
                      { ...column('guest_id'), isPrimaryKey: true },
                      column('stay_id'),
                    ],
                  },
                ],
                relationships: [],
              },
            }}
          />,
        );

        expect(screen.getByRole('heading', { name: 'guest' })).toBeDefined();
        expect(screen.queryAllByRole('combobox')).toEqual([]);
        expect(screen.queryByRole('button', { name: /^ลบ/ })).toBeNull();
        const mark = (name: string) =>
          screen.getByRole('checkbox', { name }) as HTMLInputElement;
        expect(mark('guest, คอลัมน์ guest_id, Primary key')).toHaveProperty(
          'disabled',
          true,
        );
        expect(mark('guest, คอลัมน์ guest_id, Foreign key').disabled).toBe(false);
        expect(mark('guest, คอลัมน์ stay_id, Primary key').disabled).toBe(false);
      });
    });
  });

  describe('peer review', () => {
    const submission: Submission = {
      id: 's1',
      diagram: {
        tables: [
          {
            name: 'guest',
            columns: [{ ...column('guest_id'), isPrimaryKey: true }],
          },
          { name: 'stay', columns: [] },
        ],
        relationships: [
          { from: 'guest', to: 'stay', cardinality: Cardinality.OneToMany },
        ],
      },
    };

    describe('event', () => {
      it('should show the diagram and clear the flaws when none is found', async () => {
        const user = userEvent.setup();
        render(
          <Harness
            exercise={{
              kind: ExerciseKind.PeerReview,
              diagramActivityId: 'draw',
            }}
            submission={submission}
          />,
        );
        const none = screen.getByRole('checkbox', {
          name: 'ไม่พบข้อผิดพลาด',
        }) as HTMLInputElement;
        expect(none.checked).toBe(false);

        await tabTo(user, 'checkbox', 'กำหนดคีย์ผิด');
        await user.keyboard(' ');
        expect(none.checked).toBe(false);
        expect(lastAnswer()).toEqual({
          kind: 'PEER_REVIEW',
          submissionId: 's1',
          flaws: ['WRONG_KEY'],
        });
        await tabTo(user, 'checkbox', 'ไม่พบข้อผิดพลาด');
        await user.keyboard(' ');

        expect(lastAnswer()).toEqual({
          kind: 'PEER_REVIEW',
          submissionId: 's1',
          flaws: [],
        });
        expect(screen.getByText('ตรวจแผนภาพนี้')).toBeDefined();
        expect(screen.getByRole('heading', { name: 'guest' })).toBeDefined();
        expect(screen.getByText('PK')).toBeDefined();
        expect(screen.queryAllByRole('combobox')).toEqual([]);
      });
    });
  });

  describe('repeated dependency that the exercise wrote later', () => {
    const made = { determinants: ['a'], dependent: 'b' };
    const answer: Answer = {
      kind: ExerciseKind.FunctionalDependencies,
      dependencies: [made, made],
    };

    describe('event', () => {
      it.each`
        showsGaps | first                                     | role          | name
        ${true}   | ${{ determinants: [''], dependent: '' }}  | ${'combobox'} | ${'dependency ที่ 1, ตัวกำหนดที่ 1'}
        ${false}  | ${{ determinants: ['a'], dependent: '' }} | ${'button'}   | ${'เพิ่มตัวกำหนดใน dependency ที่ 1'}
      `(
        'should go to the one to change, with gaps $showsGaps',
        ({ showsGaps, first, role, name }) => {
          goToFirstProblem(
            {
              kind: ExerciseKind.FunctionalDependencies,
              dependencies: [first, made],
              wordBank: ['c'],
              showsGaps,
            },
            answer,
          );

          expect(focused()).toBe(screen.getByRole(role, { name }));
        },
      );
    });
  });

  describe('filled answer', () => {
    describe('display', () => {
      it.each`
        kind                 | exercise      | answer                                                               | held                          | checked
        ${'multiple choice'} | ${oneChoice}  | ${chosen('b')}                                                       | ${[]}                         | ${['Room']}
        ${'matching'}        | ${matching}   | ${matched('Table', 'Column')}                                        | ${['Table', 'Column']}        | ${[]}
        ${'completion'}      | ${completion} | ${completed('primary', 'foreign')}                                   | ${['primary', 'foreign']}     | ${[]}
        ${'grouping'}        | ${grouping}   | ${grouped('Relationship', 'Entity')}                                 | ${['Relationship', 'Entity']} | ${[]}
        ${'dependencies'}    | ${determine}  | ${determined([['id', 'day'], 'name'])}                               | ${['day', 'name']}            | ${[]}
        ${'peer review'}     | ${review}     | ${{ ...createAnswer({ exercise: review }), flaws: [Flaw.WrongKey] }} | ${[]}                         | ${['กำหนดคีย์ผิด']}
      `(
        'should show what the $kind answer holds',
        ({ exercise, answer, held, checked }) => {
          render(
            <ExerciseField
              id="q1"
              exercise={exercise}
              answer={answer}
              onAnswerChange={onAnswerChangeSpy}
            />,
          );

          expect(shown()).toEqual({ chosen: held, checked });
        },
      );

      it('should show what the diagram answer holds', () => {
        const key = { ...column('guest_id'), isPrimaryKey: true };
        const answer: Answer = {
          kind: ExerciseKind.Diagram,
          diagram: {
            tables: [
              { name: 'guest', columns: [key] },
              { name: 'stay', columns: [] },
            ],
            relationships: [
              {
                from: 'guest',
                to: 'stay',
                cardinality: Cardinality.OneToMany,
              },
            ],
          },
        };

        render(
          <ExerciseField
            id="q1"
            exercise={relate}
            answer={answer}
            onAnswerChange={onAnswerChangeSpy}
          />,
        );

        expect(shown()).toEqual({
          chosen: ['guest', 'guest_id', 'stay', 'guest', 'ONE_TO_MANY', 'stay'],
          checked: ['guest, คอลัมน์ guest_id, Primary key'],
        });
      });
    });
  });

  describe('first problem of an answer', () => {
    const open = { ...determine, dependencies: [], showsGaps: false };
    const many = Cardinality.OneToMany;

    describe('event', () => {
      it.each`
        problem                    | exercise              | answer                                                                              | role          | name
        ${'no choice'}             | ${oneChoice}          | ${chosen()}                                                                         | ${'radio'}    | ${'Guest'}
        ${'an empty pair'}         | ${matching}           | ${matched('Table', '')}                                                             | ${'combobox'} | ${'Relation'}
        ${'an empty blank'}        | ${completion}         | ${completed('primary', '')}                                                         | ${'combobox'} | ${'ช่องว่างที่ 2: B ___ key'}
        ${'an item without group'} | ${grouping}           | ${grouped('Entity', '')}                                                            | ${'combobox'} | ${'Lends'}
        ${'an empty determinant'}  | ${open}               | ${determined([['day'], 'name'], [[''], 'day'])}                                     | ${'combobox'} | ${'dependency ที่ 2, ตัวกำหนดที่ 1'}
        ${'an empty dependent'}    | ${open}               | ${determined([['day'], ''])}                                                        | ${'combobox'} | ${'dependency ที่ 1, คอลัมน์ที่ถูกกำหนด'}
        ${'no determinant'}        | ${open}               | ${determined([[], 'day'])}                                                          | ${'button'}   | ${'เพิ่มตัวกำหนดใน dependency ที่ 1'}
        ${'no dependency'}         | ${open}               | ${determined()}                                                                     | ${'button'}   | ${'เพิ่ม dependency'}
        ${'no table'}              | ${diagramFromNothing} | ${drawn([])}                                                                        | ${'button'}   | ${'เพิ่มตาราง'}
        ${'an unnamed table'}      | ${diagramFromNothing} | ${drawn([['guest'], ['']])}                                                         | ${'combobox'} | ${'ชื่อตารางที่ 2'}
        ${'an unnamed column'}     | ${diagramFromNothing} | ${drawn([['guest', 'guest_id', '']])}                                               | ${'combobox'} | ${'guest, ชื่อคอลัมน์ที่ 2'}
        ${'an empty cardinality'}  | ${diagramFromNothing} | ${drawn([['guest'], ['stay']], [['guest', 'stay']])}                                | ${'combobox'} | ${'ความสัมพันธ์ที่ 1, ชนิดความสัมพันธ์'}
        ${'a repeated pair'}       | ${diagramFromNothing} | ${drawn([['guest'], ['stay']], [['guest', 'stay', many], ['stay', 'guest', many]])} | ${'combobox'} | ${'ความสัมพันธ์ที่ 2, ตารางแรก'}
        ${'no flaw chosen'}        | ${review}             | ${createAnswer({ exercise: review })}                                               | ${'checkbox'} | ${'ขาดตาราง'}
      `(
        'should go to the control for $problem',
        ({ exercise, answer, role, name }) => {
          goToFirstProblem(exercise, answer);

          expect(focused()).toBe(screen.getByRole(role, { name }));
        },
      );

      it('should go to the button that adds after the only column is removed', async () => {
        const user = userEvent.setup();
        render(<Harness exercise={diagramFromNothing} />);
        await press(user, 'เพิ่มตาราง');
        await press(user, 'เพิ่มคอลัมน์ใน ตารางที่ 1');

        await press(user, 'ลบคอลัมน์ที่ 1 ของ ตารางที่ 1');

        expect(focused()).toBe(
          screen.getByRole('button', { name: 'เพิ่มคอลัมน์ใน ตารางที่ 1' }),
        );
      });
    });
  });

  describe('disabled', () => {
    describe('display', () => {
      it('should not take anything', () => {
        render(
          <Harness
            exercise={{
              kind: ExerciseKind.Matching,
              lefts: ['Relation'],
              rights: ['Table'],
            }}
            disabled
          />,
        );

        expect(screen.getByRole('group', { name: 'คำตอบ' })).toHaveProperty(
          'disabled',
          true,
        );
      });
    });
  });

  describe('answer of another kind', () => {
    describe('display', () => {
      it('should show no controls', () => {
        render(
          <ExerciseField
            id="q1"
            exercise={{
              kind: ExerciseKind.Matching,
              lefts: ['Relation'],
              rights: ['Table'],
            }}
            answer={{ kind: ExerciseKind.Grouping, items: [] }}
            onAnswerChange={onAnswerChangeSpy}
          />,
        );

        expect(screen.queryAllByRole('combobox')).toEqual([]);
      });
    });
  });
});
