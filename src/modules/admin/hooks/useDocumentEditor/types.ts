import type { EditorAction, EditorNotice } from 'modules/admin/constants';
import type { PartProblem } from 'modules/admin/types';
import type { ContentCollection } from 'modules/api/constants';
import type { ContentDocuments, Problem } from 'modules/api/types';

export interface UseDocumentEditorParams<Collection extends ContentCollection> {
  collection: Collection;
  /** As it was loaded; a later one is not followed. */
  document: ContentDocuments[Collection];
}

/** What a revision of a document is, besides its number. */
export interface DocumentState<Content> {
  isPublished: boolean;
  content: Content;
}

/** One request that replaces the state of a document. */
export interface Change<Document extends DocumentState<unknown>> {
  /** What the document becomes when it is replaced. */
  toNext: (base: Document) => DocumentState<Document['content']>;
  request: (revision: number) => Promise<Document>;
  /** Whether the latest revision is what was asked for. */
  isDone: (latest: Document) => boolean;
  /** Whether the latest revision can be replaced without asking. */
  canReplace: (latest: Document) => boolean;
}

/** What was wrong with a content that could not be saved or published. */
export interface Refusal<Content> {
  problems: PartProblem[];
  sent: Content;
}

/** The last refusal of each action, while it counts. */
export type Refusals<Content> = Partial<Record<EditorAction, Refusal<Content>>>;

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
  /** What `problems` keep from happening. */
  refusedAction?: EditorAction;
  /** How often `problems` came up anew. */
  refusalCount: number;
  /** Somebody else changed the document, so the draft cannot be saved. */
  hasConflict: boolean;
  notice?: EditorNotice;
  /** Saves the draft. The outcome is in the other properties. */
  save: () => Promise<void>;
  /**
   * Publishes the saved content, or withdraws the document. Only a draft
   * without unsaved changes is published, so that learners get what is shown.
   *
   * @throws {ApiError} When it is not known to have happened; missing parts
   * are in `problems` too
   */
  setPublished: (isPublished: boolean) => Promise<void>;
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
