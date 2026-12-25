import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';
import type { Answer, Exercise } from 'modules/api/types';

describe('<KindField />', async () => {
  const FIELD_SPIES = {
    OptionsField: vi.fn(() => null),
    MatchingField: vi.fn(() => null),
    CompletionField: vi.fn(() => null),
    GroupingField: vi.fn(() => null),
    DependenciesField: vi.fn(() => null),
    DiagramField: vi.fn(() => null),
    PeerReviewField: vi.fn(() => null),
  };
  Object.entries(FIELD_SPIES).forEach(([name, spy]) => {
    vi.doMock(`modules/exercise/components/${name}`, () => ({
      default: spy,
    }));
  });

  const { default: KindField } = await import('.');

  const onAnswerChangeSpy = vi.fn();
  const diagram = { tables: [], relationships: [] };

  beforeEach(() => {
    Object.values(FIELD_SPIES).forEach((spy) => spy.mockClear());
  });

  describe.each`
    field                  | exercise                                                                                                    | answer
    ${'OptionsField'}      | ${{ kind: 'MULTIPLE_CHOICE', options: [], choosesSeveral: false }}                                          | ${{ kind: 'MULTIPLE_CHOICE', optionIds: [] }}
    ${'MatchingField'}     | ${{ kind: 'MATCHING', lefts: [], rights: [] }}                                                              | ${{ kind: 'MATCHING', pairs: [] }}
    ${'CompletionField'}   | ${{ kind: 'COMPLETION', blanks: [], wordBank: [] }}                                                         | ${{ kind: 'COMPLETION', blanks: [] }}
    ${'GroupingField'}     | ${{ kind: 'GROUPING', groups: [], items: [] }}                                                              | ${{ kind: 'GROUPING', items: [] }}
    ${'DependenciesField'} | ${{ kind: 'FUNCTIONAL_DEPENDENCIES', dependencies: [], wordBank: [], showsGaps: false }}                    | ${{ kind: 'FUNCTIONAL_DEPENDENCIES', dependencies: [] }}
    ${'DiagramField'}      | ${{ kind: 'DIAGRAM', start: { tables: [], relationships: [] }, tables: [], columns: [], showsGaps: false }} | ${{ kind: 'DIAGRAM', diagram }}
  `('$exercise.kind', ({ field, exercise, answer }) => {
    describe('display', () => {
      it('should give the exercise and the answer to its controls', () => {
        render(
          <KindField
            id="q1"
            exercise={exercise as Exercise}
            answer={answer as Answer}
            onAnswerChange={onAnswerChangeSpy}
          />,
        );

        expect(
          FIELD_SPIES[field as keyof typeof FIELD_SPIES],
        ).toHaveBeenCalledExactlyOnceWith(
          { id: 'q1', exercise, answer, onAnswerChange: onAnswerChangeSpy },
          undefined,
        );
      });
    });
  });

  describe('PEER_REVIEW', () => {
    describe('display', () => {
      it('should give the answer and the diagram to its controls', () => {
        const answer = {
          kind: ExerciseKind.PeerReview as const,
          submissionId: 's1',
          flaws: [],
        };
        const submission = { id: 's1', diagram };

        render(
          <KindField
            id="q1"
            exercise={{
              kind: ExerciseKind.PeerReview,
              diagramActivityId: 'draw',
            }}
            answer={answer}
            onAnswerChange={onAnswerChangeSpy}
            submission={submission}
          />,
        );

        expect(FIELD_SPIES.PeerReviewField).toHaveBeenCalledExactlyOnceWith(
          { id: 'q1', answer, submission, onAnswerChange: onAnswerChangeSpy },
          undefined,
        );
      });
    });
  });

  describe('answer of another kind', () => {
    describe('display', () => {
      it('should show nothing', () => {
        const { container } = render(
          <KindField
            id="q1"
            exercise={{
              kind: ExerciseKind.PeerReview,
              diagramActivityId: 'draw',
            }}
            answer={{ kind: ExerciseKind.Grouping, items: [] }}
            onAnswerChange={onAnswerChangeSpy}
          />,
        );

        expect(container.firstChild).toBeNull();
      });
    });
  });
});
