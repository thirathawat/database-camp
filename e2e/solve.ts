import type { Page } from '@playwright/test';
import type { Diagram, Exercise } from 'e2e/content';
import { pointer, type Hand } from 'e2e/hands';

const NO_FLAW = 'ไม่พบข้อผิดพลาด';

const CARDINALITY_LABELS = {
  ONE_TO_ONE: 'หนึ่งต่อหนึ่ง',
  ONE_TO_MANY: 'หนึ่งต่อหลาย (ตารางแรกเป็นฝั่งหนึ่ง)',
  MANY_TO_MANY: 'หลายต่อหลาย',
};

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** What every control of the answer on the page holds, in their order. */
export const readAnswer = (page: Page): Promise<(string | boolean)[]> =>
  page
    .getByRole('group', { name: 'คำตอบ', exact: true })
    .locator('select, input')
    .evaluateAll((controls) =>
      controls.map((control) => {
        const { type, value, checked } = control as HTMLInputElement;
        return type === 'radio' || type === 'checkbox' ? checked : value;
      }),
    );

/**
 * Fills in the right answer to the exercise on the page. A peer review is taken
 * to show a diagram without flaws.
 */
export async function solve(
  page: Page,
  exercise: Exercise,
  hand: Hand = pointer,
): Promise<void> {
  const list = (name: string | RegExp) =>
    page.getByRole('combobox', { name, exact: true });
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true });

  switch (exercise.kind) {
    case 'MULTIPLE_CHOICE': {
      const right = exercise.options.filter((option) => option.isCorrect);
      const role = right.length > 1 ? 'checkbox' : 'radio';
      for (const { text } of right) {
        await hand.check(page.getByRole(role, { name: text, exact: true }));
      }
      return;
    }
    case 'MATCHING':
      for (const { left, right } of exercise.pairs) {
        await hand.choose(list(left), right);
      }
      return;
    case 'GROUPING':
      for (const { name, items } of exercise.groups) {
        for (const item of items) {
          await hand.choose(list(item), name);
        }
      }
      return;
    case 'COMPLETION':
      for (const { before, after, text } of exercise.blanks) {
        const sentence = [before, '___', after].filter(Boolean).join(' ');
        await hand.choose(
          list(new RegExp(`^ช่องว่างที่ \\d+: ${escape(sentence)}$`)),
          text,
        );
      }
      return;
    case 'FUNCTIONAL_DEPENDENCIES': {
      // Dependencies with a given part are on the page from the start, in the
      // authored order, with their given determinants first.
      const isShown = ({
        determinants,
        dependent,
      }: (typeof exercise.dependencies)[number]) =>
        exercise.showsGaps ||
        dependent.isGiven ||
        determinants.some((term) => term.isGiven);
      const shown = exercise.dependencies.filter(isShown);
      const added = exercise.dependencies.filter((each) => !isShown(each));
      for (const [index, dependency] of [...shown, ...added].entries()) {
        const label = `dependency ที่ ${index + 1}`;
        const isAdded = index >= shown.length;
        if (isAdded) {
          await hand.press(button('เพิ่ม dependency'));
        }
        const given = dependency.determinants.filter((term) => term.isGiven);
        const gaps = dependency.determinants.filter((term) => !term.isGiven);
        for (const [at, { text }] of gaps.entries()) {
          const place = given.length + at;
          // A new dependency begins with one determinant.
          if (!exercise.showsGaps && !(isAdded && place === 0)) {
            await hand.press(button(`เพิ่มตัวกำหนดใน ${label}`));
          }
          await hand.choose(list(`${label}, ตัวกำหนดที่ ${place + 1}`), text);
        }
        if (!dependency.dependent.isGiven) {
          await hand.choose(
            list(`${label}, คอลัมน์ที่ถูกกำหนด`),
            dependency.dependent.text,
          );
        }
      }
      return;
    }
    case 'DIAGRAM':
      await draw(page, exercise, hand);
      return;
    case 'PEER_REVIEW':
      await hand.check(page.getByRole('checkbox', { name: NO_FLAW }));
      return;
  }
}

/**
 * The tables in the order of the page: the given ones, then the others. With
 * gaps shown, the empty tables stand by their number of columns.
 */
function tablesInPlace({
  solution,
  given,
  showsGaps,
}: Extract<Exercise, { kind: 'DIAGRAM' }>) {
  const isGiven = ({ name }: Diagram['tables'][number]) =>
    given.tables.some((table) => table.name === name);
  const others = solution.tables.filter((table) => !isGiven(table));
  if (showsGaps) {
    others.sort((a, b) => a.columns.length - b.columns.length);
  }
  return [
    ...given.tables.map(({ name, columns }) => {
      const table = solution.tables.find((each) => each.name === name);
      if (!table) {
        throw new Error(`the given table "${name}" is not in the solution`);
      }
      const known = columns.map((column) => column.name);
      return {
        name,
        given: columns,
        columns: [
          ...known.map((column) =>
            table.columns.find((each) => each.name === column),
          ),
          ...table.columns.filter((column) => !known.includes(column.name)),
        ].filter((column) => column !== undefined),
      };
    }),
    ...others.map((table) => ({ ...table, given: undefined })),
  ];
}

async function draw(
  page: Page,
  exercise: Extract<Exercise, { kind: 'DIAGRAM' }>,
  hand: Hand,
) {
  const { solution, given, showsGaps } = exercise;
  const list = (name: string) =>
    page.getByRole('combobox', { name, exact: true });
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true });

  for (const [index, table] of tablesInPlace(exercise).entries()) {
    if (!table.given) {
      if (!showsGaps) {
        await hand.press(button('เพิ่มตาราง'));
      }
      await hand.choose(list(`ชื่อตารางที่ ${index + 1}`), table.name);
    }
    for (const [at, column] of table.columns.entries()) {
      const start = table.given?.[at];
      if (!start) {
        if (!showsGaps) {
          await hand.press(button(`เพิ่มคอลัมน์ใน ${table.name}`));
        }
        await hand.choose(
          list(`${table.name}, ชื่อคอลัมน์ที่ ${at + 1}`),
          column.name,
        );
      }
      for (const [mark, key] of [
        ['isPrimaryKey', 'Primary key'],
        ['isForeignKey', 'Foreign key'],
      ] as const) {
        if (column[mark] && !start?.[mark]) {
          await hand.check(
            page.getByRole('checkbox', {
              name: `${table.name}, คอลัมน์ ${column.name}, ${key}`,
              exact: true,
            }),
          );
        }
      }
    }
  }

  const added = solution.relationships.filter(
    ({ from, to }) =>
      !given.relationships.some((each) => each.from === from && each.to === to),
  );
  for (const [at, { from, to, cardinality }] of added.entries()) {
    const label = `ความสัมพันธ์ที่ ${given.relationships.length + at + 1}`;
    if (!showsGaps) {
      await hand.press(button('เพิ่มความสัมพันธ์'));
    }
    await hand.choose(list(`${label}, ตารางแรก`), from);
    await hand.choose(
      list(`${label}, ชนิดความสัมพันธ์`),
      CARDINALITY_LABELS[cardinality],
    );
    await hand.choose(list(`${label}, ตารางที่สอง`), to);
  }
}
