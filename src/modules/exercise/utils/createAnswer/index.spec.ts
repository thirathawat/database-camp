import { describe, expect, it } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';
import createAnswer from '.';

describe('createAnswer()', () => {
  it('should choose no option', () => {
    const answer = createAnswer({
      exercise: {
        kind: ExerciseKind.MultipleChoice,
        options: [{ id: 'a', text: 'Guest' }],
        choosesSeveral: false,
      },
    });

    expect(answer).toEqual({ kind: 'MULTIPLE_CHOICE', optionIds: [] });
  });

  it('should pair every item on the left with nothing', () => {
    const answer = createAnswer({
      exercise: {
        kind: ExerciseKind.Matching,
        lefts: ['Attribute', 'Relation'],
        rights: ['Column', 'Table'],
      },
    });

    expect(answer).toEqual({
      kind: 'MATCHING',
      pairs: [
        { left: 'Attribute', right: '' },
        { left: 'Relation', right: '' },
      ],
    });
  });

  it('should leave every blank empty', () => {
    const answer = createAnswer({
      exercise: {
        kind: ExerciseKind.Completion,
        blanks: [{ id: 'key', before: 'A', after: 'key' }],
        wordBank: ['primary'],
      },
    });

    expect(answer).toEqual({
      kind: 'COMPLETION',
      blanks: [{ id: 'key', text: '' }],
    });
  });

  it('should put every item in no group', () => {
    const answer = createAnswer({
      exercise: {
        kind: ExerciseKind.Grouping,
        groups: ['Entity'],
        items: ['Guest'],
      },
    });

    expect(answer).toEqual({
      kind: 'GROUPING',
      items: [{ item: 'Guest', group: '' }],
    });
  });

  it('should start with the dependencies and gaps of the exercise', () => {
    const dependencies = [{ determinants: ['guest_id', ''], dependent: '' }];

    const answer = createAnswer({
      exercise: {
        kind: ExerciseKind.FunctionalDependencies,
        dependencies,
        wordBank: ['stay_date'],
        showsGaps: true,
      },
    });

    expect(answer).toEqual({ kind: 'FUNCTIONAL_DEPENDENCIES', dependencies });
  });

  it('should start with the diagram of the exercise', () => {
    const start = {
      tables: [
        {
          name: 'guest',
          columns: [{ name: '', isPrimaryKey: false, isForeignKey: false }],
        },
      ],
      relationships: [],
    };

    const answer = createAnswer({
      exercise: {
        kind: ExerciseKind.Diagram,
        start,
        tables: [],
        columns: [],
        showsGaps: true,
      },
    });

    expect(answer).toEqual({ kind: 'DIAGRAM', diagram: start });
  });

  it('should review the given submission with nothing chosen', () => {
    const answer = createAnswer({
      exercise: {
        kind: ExerciseKind.PeerReview,
        diagramActivityId: 'draw',
      },
      submissionId: 'submission-1',
    });

    expect(answer).toStrictEqual({
      kind: 'PEER_REVIEW',
      submissionId: 'submission-1',
    });
  });
});
