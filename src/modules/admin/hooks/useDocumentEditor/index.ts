import { useRef, useState } from 'react';
import { EditorNotice, UnsendableCode } from 'modules/admin/constants';
import type { PartProblem } from 'modules/admin/types';
import findNumberProblems from 'modules/admin/utils/findNumberProblems';
import findStandingProblems from 'modules/admin/utils/findStandingProblems';
import isSameContent from 'modules/admin/utils/isSameContent';
import { RefusalCode, type ContentCollection } from 'modules/api/constants';
import useRequest from 'modules/api/hooks/useRequest';
import deleteDocument from 'modules/api/services/deleteDocument';
import fetchDocument from 'modules/api/services/fetchDocument';
import saveDocument from 'modules/api/services/saveDocument';
import type { FetchDocumentParams } from 'modules/api/services/fetchDocument/types';
import type { ContentDocuments, Problem } from 'modules/api/types';
import getProblem from 'modules/api/utils/getProblem';
import isOutcomeUnknown from 'modules/api/utils/isOutcomeUnknown';
import type { DocumentEditor, Refusal, UseDocumentEditorParams } from './types';

/**
 * Holds a document while an admin edits it. A save never overwrites what
 * somebody else wrote, and after a request without a reply the document itself
 * tells what became of it.
 *
 * @example
 * ```ts
 * const { draft, setDraft, save } = useDocumentEditor({ collection, document })
 * setDraft({ ...draft, title: 'Design' })
 * await save()
 * ```
 */
export default function useDocumentEditor<
  Collection extends ContentCollection,
>({
  collection,
  document,
}: UseDocumentEditorParams<Collection>): DocumentEditor<Collection> {
  type Document = ContentDocuments[Collection];
  type Content = Document['content'];
  const [saved, setSaved] = useState<Document>(document);
  const [draft, setDraft] = useState<Content>(document.content);
  const [hasConflict, setConflict] = useState(false);
  const [notice, setNotice] = useState<EditorNotice>();
  const [refusal, setRefusal] = useState<Refusal<Content>>();
  const [refusalCount, setRefusalCount] = useState(0);
  const { isSending, problem, send } = useRequest();
  // What was sent since the saved revision without learning what became of it.
  const unconfirmedRef = useRef<Content[]>([]);
  const target = { collection, documentId: document.id };
  const hasChanges = !isSameContent(draft, saved.content);
  const problems = refusal ? findStandingProblems({ ...refusal, draft }) : [];

  // A newer revision with one of these contents is no one else's work.
  const isOwn = ({ isPublished, content }: Document) =>
    isPublished === saved.isPublished &&
    [saved.content, ...unconfirmedRef.current].some((own) =>
      isSameContent(own, content),
    );

  const write = async (content: Content): Promise<Document> => {
    const writeOver = async (revision: number): Promise<Document> => {
      try {
        return await saveDocument({ ...target, revision, content });
      } catch (error) {
        if (isOutcomeUnknown(getProblem(error))) {
          unconfirmedRef.current.push(content);
        }
        throw error;
      }
    };
    try {
      return await writeOver(saved.revision);
    } catch (error) {
      const failure = getProblem(error);
      const isOutdated = failure.code === RefusalCode.RevisionChanged;
      if (!isOutdated && !isOutcomeUnknown(failure)) {
        throw error;
      }
      const latest: Document = await fetchDocument(target).catch(
        (lookupError: unknown) => {
          throw isOutdated ? lookupError : error;
        },
      );
      const isNewer = latest.revision !== saved.revision;
      if (isNewer && isSameContent(latest.content, content)) {
        return latest;
      }
      if (isOutdated && isOwn(latest)) {
        return writeOver(latest.revision);
      }
      throw error;
    }
  };

  const adopt = (latest: Document) => {
    unconfirmedRef.current = [];
    setSaved(latest);
  };

  const refuse = (found: PartProblem[]) => {
    setRefusal({ problems: found, sent: draft });
    setRefusalCount((count) => count + 1);
  };

  const save = async () => {
    setNotice(undefined);
    const numberProblems = findNumberProblems(draft);
    if (numberProblems.length > 0) {
      const others = problems.filter(
        ({ code }) => code !== UnsendableCode.NotWholeNumber,
      );
      refuse([...others, ...numberProblems]);
      return;
    }
    const failure = await send(async () => {
      const hasUnconfirmed = unconfirmedRef.current.length > 0;
      // Even the same content would end the attempts at an exam under way.
      if (hasChanges || hasUnconfirmed) {
        adopt(await write(draft));
      }
    });
    if (failure?.problems) {
      refuse(failure.problems);
    } else if (!failure) {
      setRefusal(undefined);
    }
    setConflict(failure?.code === RefusalCode.RevisionChanged);
    setNotice(failure ? undefined : EditorNotice.Saved);
  };

  const openLatest = async () => {
    const latest: Document = await fetchDocument(target);
    adopt(latest);
    setDraft(latest.content);
    setRefusal(undefined);
    setConflict(false);
    setNotice(EditorNotice.LatestOpened);
  };

  const remove = async () => {
    try {
      await deleteDocument({ ...target, revision: saved.revision });
    } catch (error) {
      const failure = getProblem(error);
      const evidence = isOutcomeUnknown(failure)
        ? await findLoadProblem(target)
        : failure;
      if (evidence?.code !== RefusalCode.NotFound) {
        throw error;
      }
    }
  };

  return {
    collection,
    saved,
    draft,
    setDraft,
    hasChanges,
    isSaving: isSending,
    problem:
      problem?.code === RefusalCode.RevisionChanged || problem?.problems
        ? undefined
        : problem,
    problems,
    refusalCount,
    hasConflict,
    notice,
    save,
    openLatest,
    remove,
  };
}

async function findLoadProblem(
  target: FetchDocumentParams<ContentCollection>,
): Promise<Problem | undefined> {
  try {
    await fetchDocument(target);
    return undefined;
  } catch (error) {
    return getProblem(error);
  }
}
