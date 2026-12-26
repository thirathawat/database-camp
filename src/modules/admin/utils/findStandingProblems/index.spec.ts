import { describe, expect, it } from 'vitest';
import { ContentProblemCode } from 'modules/api/constants';

describe('findStandingProblems()', async () => {
  const { default: findStandingProblems } = await import('.');

  const problem = (path: string) => ({
    path,
    code: ContentProblemCode.Missing,
  });
  const sent = {
    title: '',
    activities: [
      { id: 'a', title: 'A', exercise: { pairs: [{ left: '' }] } },
      { id: 'b', title: '', exercise: null },
    ],
  };
  const [a, b] = sent.activities;
  const find = (path: string, draft: unknown) =>
    findStandingProblems({ problems: [problem(path)], sent, draft });

  it('should keep a problem while its part is as it was sent', () => {
    expect(find('title', { ...sent, activities: [] })).toEqual([
      problem('title'),
    ]);
  });

  it('should drop a problem once its part has changed', () => {
    expect(find('title', { ...sent, title: 'Design' })).toEqual([]);
  });

  it('should follow a part with an ID to its new place', () => {
    expect(
      find('activities[1].title', { ...sent, activities: [b, a] }),
    ).toEqual([problem('activities[0].title')]);
  });

  it('should drop a problem of a part that was removed', () => {
    expect(find('activities[1].title', { ...sent, activities: [a] })).toEqual(
      [],
    );
  });

  it('should drop a problem of a part without an ID that was removed', () => {
    expect(
      find('activities[0].exercise.pairs[0].left', structuredClone(sent)),
    ).toEqual([problem('activities[0].exercise.pairs[0].left')]);
    expect(
      find('activities[0].exercise.pairs[0].left', {
        ...sent,
        activities: [{ ...a, exercise: { pairs: [] } }],
      }),
    ).toEqual([]);
  });

  it('should follow a text when one before it was removed', () => {
    expect(
      findStandingProblems({
        problems: [problem('items[0]'), problem('items[2]')],
        sent: { items: ['', 'x', ''] },
        draft: { items: ['x', ''] },
      }),
    ).toEqual([problem('items[1]')]);
  });

  it('should follow a part without an ID when one before it was removed', () => {
    const findAfter = (draft: object) =>
      findStandingProblems({
        problems: [problem('pairs[0].right'), problem('pairs[1].left')],
        sent: {
          pairs: [
            { left: 'x', right: '' },
            { left: '', right: 'y' },
          ],
        },
        draft: { pairs: [draft] },
      });

    expect(findAfter({ left: '', right: 'y' })).toEqual([
      problem('pairs[0].left'),
    ]);
    expect(findAfter({ left: 'z', right: 'y' })).toEqual([]);
  });

  it('should not take a new part for one that was filled in', () => {
    expect(
      findStandingProblems({
        problems: [problem('pairs[0].left')],
        sent: { pairs: [{ left: '', right: '' }] },
        draft: {
          pairs: [
            { left: 'x', right: 'y' },
            { left: '', right: '' },
          ],
        },
      }),
    ).toEqual([]);
  });

  it('should drop the problem of the text before a blank once either text around it changed', () => {
    const blank = { id: 'a', text: '', before: '', after: '' };
    const problems = [problem('blanks[0].before')];
    const findAfter = (change: object) =>
      findStandingProblems({
        problems,
        sent: { blanks: [blank] },
        draft: { blanks: [{ ...blank, ...change }] },
      });

    expect(findAfter({ before: 'x' })).toEqual([]);
    expect(findAfter({ after: 'x' })).toEqual([]);
    expect(findAfter({ text: 'x' })).toEqual(problems);
  });

  it('should drop a problem of a list once the list has changed', () => {
    expect(find('activities', { ...sent, activities: [a] })).toEqual([]);
  });

  it.each(['given', 'solution'])(
    'should drop a problem of what a diagram gives once its %s changed',
    (part) => {
      const exercise = {
        solution: { tables: ['course'] },
        given: { tables: ['course'] },
        showsGaps: true,
      };
      const problems = [
        { path: 'exercise.given', code: ContentProblemCode.NothingToDo },
      ];
      const findAfter = (change: object) =>
        findStandingProblems({
          problems,
          sent: { exercise },
          draft: { exercise: { ...exercise, ...change } },
        });

      expect(findAfter({ showsGaps: false })).toEqual(problems);
      expect(findAfter({ [part]: { tables: [] } })).toEqual([]);
    },
  );
});
