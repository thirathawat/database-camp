import { describe, expect, it } from 'vitest';
import { ContentProblemCode } from 'modules/api/constants';

describe('placeGivenProblems()', async () => {
  const { default: placeGivenProblems } = await import('.');

  const first = 'activities[0].exercise';
  const problem = (path: string, code = ContentProblemCode.Missing) => ({
    path,
    code,
  });
  const allGiven = ContentProblemCode.NothingToDo;

  it('should move a problem of the given part to the tables', () => {
    expect(placeGivenProblems([problem(`${first}.given`, allGiven)])).toEqual([
      problem(`${first}.solution.tables`, allGiven),
    ]);
  });

  it('should name a mistake in the solution once', () => {
    const own = problem(`${first}.solution.tables[1].name`);

    expect(
      placeGivenProblems([own, problem(`${first}.given.tables[0].name`)]),
    ).toEqual([own]);
  });

  it('should tell the exercises apart', () => {
    const own = problem(`${first}.solution.tables[0].name`);

    expect(
      placeGivenProblems([
        own,
        problem('activities[1].exercise.given', allGiven),
      ]),
    ).toEqual([
      own,
      problem('activities[1].exercise.solution.tables', allGiven),
    ]);
  });

  it('should name a given part that does not fit once', () => {
    const unknown = ContentProblemCode.Unknown;

    expect(
      placeGivenProblems([
        problem(`${first}.given.tables[0].name`, unknown),
        problem(`${first}.given.relationships[0]`, unknown),
      ]),
    ).toEqual([problem(`${first}.solution.tables`, unknown)]);
  });
});
