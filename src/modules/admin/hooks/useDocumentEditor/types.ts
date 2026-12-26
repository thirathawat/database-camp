import type { EditorNotice } from 'modules/admin/constants';
import type { PartProblem } from 'modules/admin/types';
import type { ContentCollection } from 'modules/api/constants';
import type { ContentDocuments, Problem } from 'modules/api/types';

export interface UseDocumentEditorParams<Collection extends ContentCollection> {
  collection: Collection;
  /** As it was loaded; a later one is not followed. */
  document: ContentDocuments[Collection];
}

/** What was wrong with a content that could not be saved. */
export interface Refusal<Content> {
  problems: PartProblem[];
  sent: Content;
}

/** A document that is being edited. */
export interface DocumentEditor<
  Collection extends ContentCollection = ContentCollection,
> {
  collection: Collection;
  /** The document as the server last had it. */
  saved: ContentDocuments[Collection];
  /** The content with what is not saved yet. */
  draft: ContentDocuments[Collection]['content'];
  setDraft: (draft: ContentDocuments[Collection]['content']) => void;
  hasChanges: boolean;
  isSaving: boolean;
  /** Why the last save failed, unless `hasConflict` or `problems` says so. */
  problem?: Problem;
  /** The parts that have to change and have not yet. */
  problems: PartProblem[];
  /** How often `problems` came up anew. */
  refusalCount: number;
  /** Somebody else changed the document, so the draft cannot be saved. */
  hasConflict: boolean;
  notice?: EditorNotice;
  /** Saves the draft. The outcome is in the other properties. */
  save: () => Promise<void>;
  /**
   * Replaces the draft with the latest version.
   *
   * @throws {ApiError} When it could not be loaded
   */
  openLatest: () => Promise<void>;
  /**
   * Deletes the document.
   *
   * @throws {ApiError} When it is not known to be gone
   */
  remove: () => Promise<void>;
}
