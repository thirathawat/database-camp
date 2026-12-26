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

  it('should compare a part without an ID by its place', () => {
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

  it('should drop a problem of a list once the list has changed', () => {
    expect(find('activities', { ...sent, activities: [a] })).toEqual([]);
  });
});
