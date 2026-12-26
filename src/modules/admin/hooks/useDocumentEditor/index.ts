import { useRef, useState } from 'react';
import {
  EditorAction,
  EditorNotice,
  UnsendableCode,
} from 'modules/admin/constants';
import type { PartProblem } from 'modules/admin/types';
import findNumberProblems from 'modules/admin/utils/findNumberProblems';
import findStandingProblems from 'modules/admin/utils/findStandingProblems';
import isSameContent from 'modules/admin/utils/isSameContent';
import placeGivenProblems from 'modules/admin/utils/placeGivenProblems';
import { RefusalCode, type ContentCollection } from 'modules/api/constants';
import useRequest from 'modules/api/hooks/useRequest';
import deleteDocument from 'modules/api/services/deleteDocument';
import fetchDocument from 'modules/api/services/fetchDocument';
import publishDocument from 'modules/api/services/publishDocument';
import saveDocument from 'modules/api/services/saveDocument';
import withdrawDocument from 'modules/api/services/withdrawDocument';
import type { FetchDocumentParams } from 'modules/api/services/fetchDocument/types';
import type { ContentDocuments, Problem } from 'modules/api/types';
import ApiError from 'modules/api/utils/ApiError';
import getProblem from 'modules/api/utils/getProblem';
import isOutcomeUnknown from 'modules/api/utils/isOutcomeUnknown';
import type {
  Change,
  DocumentEditor,
  DocumentState,
  Refusals,
  UseDocumentEditorParams,
} from './types';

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
  const [refusals, setRefusals] = useState<Refusals<Content>>({});
  const [refusalCount, setRefusalCount] = useState(0);
  const [settledProblem, setSettledProblem] = useState<Problem>();
  const { isSending, problem, send } = useRequest();
  const latestRef = useRef<Document>(document);
  // What was sent since the latest known revision and may have arrived.
  const sentRef = useRef<DocumentState<Content>[]>([]);
  const turnRef = useRef<Promise<unknown>>(Promise.resolve());
  // How often the latest version took the place of what was on the page.
  const openingsRef = useRef(0);
  const target = { collection, documentId: document.id };
  const hasChanges = !isSameContent(draft, saved.content);
  // What keeps the draft from being saved comes first.
  const standing = Object.values(EditorAction)
    .map((action) => {
      const refusal = refusals[action];
      return {
        action,
        problems: refusal ? findStandingProblems({ ...refusal, draft }) : [],
      };
    })
    .find(({ problems }) => problems.length > 0);

  /**
   * Each change starts from what the one before it left. One that was asked
   * for while the latest version was loading is refused, because the admin had
   * not seen that version.
   */
  const takeTurn = <Result>(request: () => Promise<Result>) => {
    const openings = openingsRef.current;
    const turn = turnRef.current.then(() => {
      if (openingsRef.current !== openings) {
        throw new ApiError({ code: RefusalCode.RevisionChanged });
      }
      return request();
    });
    turnRef.current = turn.catch(() => undefined);
    return turn;
  };

  const adopt = (latest: Document) => {
    sentRef.current = [];
    latestRef.current = latest;
    setSaved(latest);
  };

  const change = async ({
    toNext,
    request,
    isDone,
    canReplace,
  }: Change<Document>) => {
    const requestOver = async (base: Document) => {
      const next = toNext(base);
      sentRef.current.push(next);
      try {
        return await request(base.revision);
      } catch (error) {
        if (!isOutcomeUnknown(getProblem(error))) {
          sentRef.current = sentRef.current.filter((sent) => sent !== next);
        }
        throw error;
      }
    };
    const known = latestRef.current;
    try {
      adopt(await requestOver(known));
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
      if (latest.revision !== known.revision && isDone(latest)) {
        adopt(latest);
      } else if (isOutdated && canReplace(latest)) {
        adopt(await requestOver(latest));
      } else {
        throw error;
      }
    }
  };

  const write = async (content: Content) => {
    const known = latestRef.current;
    const hasUnconfirmed = sentRef.current.length > 0;
    // Even the same content would end the attempts at an exam under way.
    if (isSameContent(content, known.content) && !hasUnconfirmed) {
      return;
    }
    await change({
      toNext: ({ isPublished }) => ({ isPublished, content }),
      request: (revision) => saveDocument({ ...target, revision, content }),
      isDone: (latest) => isSameContent(latest.content, content),
      // A newer revision in one of these states is no one else's work.
      canReplace: (latest) =>
        [known, ...sentRef.current].some(
          (own) =>
            own.isPublished === latest.isPublished &&
            isSameContent(own.content, latest.content),
        ),
    });
  };

  const refuse = (problems: PartProblem[], action: EditorAction) => {
    setRefusals((current) => ({
      ...current,
      [action]: { problems, sent: draft },
    }));
    setRefusalCount((count) => count + 1);
  };

  const save = async () => {
    setNotice(undefined);
    const numberProblems = findNumberProblems(draft);
    if (numberProblems.length > 0) {
      const others =
        standing?.action === EditorAction.Save
          ? standing.problems.filter((other) => !isUnsendable(other))
          : [];
      // It is no longer what keeps the draft from being saved.
      if (problem && !isOutcomeUnknown(problem)) {
        setSettledProblem(problem);
      }
      refuse([...others, ...numberProblems], EditorAction.Save);
      return;
    }
    const openings = openingsRef.current;
    const failure = await send(() => takeTurn(() => write(draft)));
    // What became of an earlier draft says nothing about the latest version.
    if (openingsRef.current !== openings) {
      return;
    }
    if (failure?.problems) {
      refuse(failure.problems, EditorAction.Save);
    } else if (!failure) {
      setRefusals((current) => ({
        ...current,
        [EditorAction.Save]: undefined,
      }));
    }
    setConflict(failure?.code === RefusalCode.RevisionChanged);
    setNotice(failure ? undefined : EditorNotice.Saved);
  };

  const setPublished = async (isPublished: boolean) => {
    const request = isPublished ? publishDocument : withdrawDocument;
    setNotice(undefined);
    try {
      await takeTurn(async () => {
        const { content } = latestRef.current;
        // A change before this one may have left something else.
        if (isPublished && !isSameContent(content, draft)) {
          throw new ApiError({ code: RefusalCode.RevisionChanged });
        }
        const hasKnownContent = (latest: Document) =>
          isSameContent(latest.content, content);
        await change({
          toNext: () => ({ isPublished, content }),
          request: (revision) => request({ ...target, revision }),
          isDone: (latest) =>
            latest.isPublished === isPublished && hasKnownContent(latest),
          // Learners get only what the admin has seen.
          canReplace: hasKnownContent,
        });
      });
      setRefusals(({ [EditorAction.Save]: refusal }) =>
        refusal
          ? {
              [EditorAction.Save]: {
                ...refusal,
                problems: refusal.problems.filter(isUnsendable),
              },
            }
          : {},
      );
    } catch (error) {
      const failure = getProblem(error);
      if (failure.problems) {
        refuse(failure.problems, EditorAction.Publish);
      }
      throw error;
    }
  };

  const openLatest = async () => {
    await takeTurn(async () => {
      adopt(await fetchDocument(target));
      openingsRef.current += 1;
    });
    setDraft(latestRef.current.content);
    setRefusals({});
    setConflict(false);
    setNotice(EditorNotice.LatestOpened);
  };

  const remove = () =>
    takeTurn(async () => {
      const { revision } = latestRef.current;
      try {
        await deleteDocument({ ...target, revision });
      } catch (error) {
        const failure = getProblem(error);
        const evidence = isOutcomeUnknown(failure)
          ? await findLoadProblem(target)
          : failure;
        if (evidence?.code !== RefusalCode.NotFound) {
          throw error;
        }
      }
    });

  return {
    collection,
    saved,
    draft,
    setDraft,
    hasChanges,
    isSaving: isSending,
    problem:
      problem === settledProblem ||
      problem?.code === RefusalCode.RevisionChanged ||
      problem?.problems
        ? undefined
        : problem,
    problems: placeGivenProblems(standing?.problems ?? []),
    refusedAction: standing?.action,
    refusalCount,
    hasConflict,
    notice,
    save,
    setPublished,
    openLatest,
    remove,
  };
}

function isUnsendable({ code }: PartProblem): boolean {
  return code === UnsendableCode.NotWholeNumber;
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
