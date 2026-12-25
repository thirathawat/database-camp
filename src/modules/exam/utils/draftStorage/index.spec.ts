import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Cardinality, ExerciseKind } from 'modules/api/constants';
import type { Answer } from 'modules/api/types';
import { ExamStage } from 'modules/exam/constants';
import type { ExamDraft } from 'modules/exam/types';

describe('draftStorage', async () => {
  const { default: draftStorage } = await import('.');

  const mint = { learnerId: 'learner-1', examId: 'design-exam' };
  const KEY = 'database-camp:exam-draft:learner-1:design-exam';

  const answers: Record<string, Answer> = {
    a: { kind: ExerciseKind.MultipleChoice, optionIds: ['x'] },
    b: { kind: ExerciseKind.Matching, pairs: [{ left: 'l', right: '' }] },
    c: { kind: ExerciseKind.Completion, blanks: [{ id: '1', text: 't' }] },
    d: { kind: ExerciseKind.Grouping, items: [{ item: 'i', group: 'g' }] },
    e: {
      kind: ExerciseKind.FunctionalDependencies,
      dependencies: [{ determinants: ['a'], dependent: 'b' }],
    },
    f: {
      kind: ExerciseKind.Diagram,
      diagram: {
        tables: [
          {
            name: 'guest',
            columns: [{ name: 'id', isPrimaryKey: true, isForeignKey: false }],
          },
        ],
        relationships: [
          { from: 'guest', to: '', cardinality: Cardinality.OneToMany },
        ],
      },
    },
  };
  const draft: ExamDraft = {
    revision: 3,
    place: { stage: ExamStage.Question, questionId: 'b' },
    answers,
    attemptId: 'attempt-9',
  };

  beforeEach(() => {
    sessionStorage.clear();
  });

  describe('function', () => {
    describe('save()', () => {
      it('should keep the draft for load() of the same learner and exam', () => {
        draftStorage.save({ ...mint, draft });

        expect(draftStorage.load(mint)).toEqual(draft);
        expect(sessionStorage.getItem(KEY)).not.toBeNull();
      });

      it('should keep apart drafts whose IDs hold the separator', () => {
        draftStorage.save({ learnerId: 'a:b', examId: 'c', draft });

        expect(
          draftStorage.load({ learnerId: 'a', examId: 'b:c' }),
        ).toBeUndefined();
      });

      it('should not throw when storage is full', () => {
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
          throw new DOMException('full', 'QuotaExceededError');
        });

        expect(() => draftStorage.save({ ...mint, draft })).not.toThrow();
      });
    });

    describe('load()', () => {
      it.each([
        { owner: { ...mint, learnerId: 'learner-2' } },
        { owner: { ...mint, examId: 'keys-exam' } },
      ])('should not give the draft of another owner $owner', ({ owner }) => {
        draftStorage.save({ ...mint, draft });

        expect(draftStorage.load(owner)).toBeUndefined();
      });

      it.each([
        { stored: 'not json' },
        { stored: '[]' },
        { stored: '{"answers":{}}' },
        { stored: '{"place":{"stage":"elsewhere"},"answers":{}}' },
        { stored: '{"place":{"stage":"question"},"answers":{}}' },
        {
          stored:
            '{"place":{"stage":"review"},"answers":{"a":{"kind":"MATCHING"}}}',
        },
        { stored: '{"place":{"stage":"review"},"answers":{},"attemptId":1}' },
      ])('should drop what cannot be read: $stored', ({ stored }) => {
        sessionStorage.setItem(KEY, stored);

        expect(draftStorage.load(mint)).toBeUndefined();
      });

      it('should give nothing when storage is not allowed', () => {
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
          throw new DOMException('no', 'SecurityError');
        });

        expect(draftStorage.load(mint)).toBeUndefined();
      });
    });

    describe('remove()', () => {
      it('should remove only the draft of the owner', () => {
        const other = { ...mint, examId: 'keys-exam' };
        draftStorage.save({ ...mint, draft });
        draftStorage.save({ ...other, draft });

        draftStorage.remove(mint);

        expect(draftStorage.load(mint)).toBeUndefined();
        expect(draftStorage.load(other)).toEqual(draft);
      });

      it('should not throw when storage is not allowed', () => {
        vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
          throw new DOMException('no', 'SecurityError');
        });

        expect(() => draftStorage.remove(mint)).not.toThrow();
      });
    });

    describe('removeAll()', () => {
      it('should remove every draft and nothing else', () => {
        const other = { learnerId: 'learner-2', examId: 'keys-exam' };
        draftStorage.save({ ...mint, draft });
        sessionStorage.setItem('other-app', 'stays');
        draftStorage.save({ ...other, draft });

        draftStorage.removeAll();

        expect(draftStorage.load(mint)).toBeUndefined();
        expect(draftStorage.load(other)).toBeUndefined();
        expect(sessionStorage.getItem('other-app')).toBe('stays');
      });

      it('should not throw when storage is not allowed', () => {
        vi.spyOn(Storage.prototype, 'key').mockImplementation(() => {
          throw new DOMException('no', 'SecurityError');
        });
        draftStorage.save({ ...mint, draft });

        expect(() => draftStorage.removeAll()).not.toThrow();
      });
    });
  });
});
