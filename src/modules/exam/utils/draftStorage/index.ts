import * as v from 'valibot';
import type { DraftOwner, ExamDraft } from 'modules/exam/types';
import { DRAFT_SCHEMA, PREFIX } from './constants';

const keyOf = ({ learnerId, examId }: DraftOwner) =>
  `${PREFIX}${encodeURIComponent(learnerId)}:${encodeURIComponent(examId)}`;

/**
 * The exams being answered in this tab, one for each learner and exam. Storage
 * that is full or not allowed is silently done without, so that the exam goes
 * on.
 *
 * @example
 * ```ts
 * draftStorage.save({ learnerId, examId, draft })
 * ```
 */
const draftStorage = {
  /** @returns `undefined` also for a draft that cannot be read */
  load(owner: DraftOwner): ExamDraft | undefined {
    try {
      const stored = sessionStorage.getItem(keyOf(owner));
      const draft = v.safeParse(DRAFT_SCHEMA, JSON.parse(stored ?? 'null'));
      return draft.success ? draft.output : undefined;
    } catch {
      return undefined;
    }
  },

  save({ draft, ...owner }: DraftOwner & { draft: ExamDraft }): void {
    try {
      sessionStorage.setItem(keyOf(owner), JSON.stringify(draft));
    } catch {
      // The answers then stay only for as long as the page does.
    }
  },

  remove(owner: DraftOwner): void {
    try {
      sessionStorage.removeItem(keyOf(owner));
    } catch {
      // Nothing could be kept either.
    }
  },

  /** Removes the drafts of every learner. */
  removeAll(): void {
    try {
      const keys = Array.from({ length: sessionStorage.length }, (_, index) =>
        sessionStorage.key(index),
      );
      keys
        .filter((key) => key?.startsWith(PREFIX))
        .forEach((key) => sessionStorage.removeItem(String(key)));
    } catch {
      // Nothing could be kept either.
    }
  },
};

export default draftStorage;
