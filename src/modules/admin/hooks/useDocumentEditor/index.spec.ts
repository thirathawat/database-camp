import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  ContentCollection,
  ContentProblemCode,
  LocalProblemCode,
  RefusalCode,
} from 'modules/api/constants';
import type { Problem } from 'modules/api/types';

describe('useDocumentEditor()', async () => {
  const saveDocumentSpy = vi.fn();
  const fetchDocumentSpy = vi.fn();
  const deleteDocumentSpy = vi.fn();
  vi.doMock('modules/api/services/saveDocument', () => ({
    default: saveDocumentSpy,
  }));
  vi.doMock('modules/api/services/fetchDocument', () => ({
    default: fetchDocumentSpy,
  }));
  vi.doMock('modules/api/services/deleteDocument', () => ({
    default: deleteDocumentSpy,
  }));

  const { default: ApiError } = await import('modules/api/utils/ApiError');
  const { EditorNotice, UnsendableCode } =
    await import('modules/admin/constants');
  const { default: useDocumentEditor } = await import('.');

  const collection = ContentCollection.Topics;
  const target = { collection, documentId: 'design' };
  const opened = { title: 'Keys', summary: '', position: 3 };
  const edited = { ...opened, title: 'All keys' };
  const foreign = { ...opened, title: 'Foreign' };
  const failure = (code: Problem['code']) => new ApiError({ code });
  const noReply = failure(LocalProblemCode.NoReply);
  const outdated = failure(RefusalCode.RevisionChanged);
  const document = (
    revision: number,
    content = opened,
    isPublished = false,
  ) => ({
    id: 'design',
    revision,
    isPublished,
    content,
  });
  const renderEditor = () => {
    const { result } = renderHook(() =>
      useDocumentEditor({ collection, document: document(3) }),
    );
    return {
      result,
      edit: (content = edited) => act(() => result.current.setDraft(content)),
      save: () => act(async () => void (await result.current.save())),
    };
  };

  describe('nothing was edited', () => {
    it('should send nothing, so that no attempt at an exam is lost', async () => {
      const { result, save } = renderEditor();

      await save();

      expect(result.current.hasChanges).toBe(false);
      expect(saveDocumentSpy).not.toHaveBeenCalled();
      expect(result.current.notice).toBe(EditorNotice.Saved);
    });
  });

  describe('something was edited', () => {
    it('should save it over the revision that was opened', async () => {
      saveDocumentSpy.mockResolvedValue(document(4, edited));
      const { result, edit, save } = renderEditor();
      edit();
      expect(result.current.hasChanges).toBe(true);

      await save();

      expect(saveDocumentSpy).toHaveBeenCalledExactlyOnceWith({
        ...target,
        revision: 3,
        content: edited,
      });
      expect(result.current.hasChanges).toBe(false);
      expect(result.current.notice).toBe(EditorNotice.Saved);
      expect(result.current.saved).toEqual(document(4, edited));
    });

    it('should save the next edit over the new revision', async () => {
      saveDocumentSpy.mockResolvedValueOnce(document(4, edited));
      const { edit, save } = renderEditor();
      edit();
      await save();
      saveDocumentSpy.mockResolvedValueOnce(document(5, foreign));
      edit(foreign);

      await save();

      expect(saveDocumentSpy).toHaveBeenLastCalledWith({
        ...target,
        revision: 4,
        content: foreign,
      });
    });

    it('should keep what is written while it is being sent', async () => {
      let reply: (saved: unknown) => void = () => {};
      saveDocumentSpy.mockReturnValue(
        new Promise((resolve) => {
          reply = resolve;
        }),
      );
      const { result, edit } = renderEditor();
      edit();
      act(() => void result.current.save());
      expect(result.current.isSaving).toBe(true);
      edit(foreign);

      await act(async () => reply(document(4, edited)));

      expect(result.current.draft).toEqual(foreign);
      expect(result.current.hasChanges).toBe(true);
    });

    it('should pass a refusal on and keep the edit', async () => {
      saveDocumentSpy.mockRejectedValue(failure(RefusalCode.TooLarge));
      const { result, edit, save } = renderEditor();
      edit();

      await save();

      expect(result.current.problem?.code).toBe(RefusalCode.TooLarge);
      expect(result.current.draft).toEqual(edited);
      expect(result.current.notice).toBeUndefined();
      expect(fetchDocumentSpy).not.toHaveBeenCalled();
    });

    it('should forget a refusal once the refused edit is taken back', async () => {
      saveDocumentSpy.mockRejectedValue(failure(RefusalCode.TooLarge));
      const { result, edit, save } = renderEditor();
      edit();
      await save();
      edit(opened);

      await save();

      expect(result.current.problem).toBeUndefined();
      expect(result.current.notice).toBe(EditorNotice.Saved);
      expect(saveDocumentSpy).toHaveBeenCalledOnce();
    });
  });

  describe('parts of it have to change', () => {
    const missingTitle = { path: 'title', code: ContentProblemCode.Missing };
    const refusal = new ApiError({
      code: RefusalCode.ContentIncomplete,
      problems: [missingTitle],
    });

    it('should name them instead of a problem of the whole', async () => {
      saveDocumentSpy.mockRejectedValue(refusal);
      const { result, edit, save } = renderEditor();
      edit();

      await save();

      expect(result.current.problems).toEqual([missingTitle]);
      expect(result.current.refusalCount).toBe(1);
      expect(result.current.problem).toBeUndefined();
    });

    it('should drop one once its part has changed', async () => {
      saveDocumentSpy.mockRejectedValue(refusal);
      const { result, edit, save } = renderEditor();
      edit();
      await save();

      edit(foreign);

      expect(result.current.problems).toEqual([]);
      expect(result.current.refusalCount).toBe(1);
    });

    it('should count each refusal', async () => {
      saveDocumentSpy.mockRejectedValue(refusal);
      const { result, edit, save } = renderEditor();
      edit();
      await save();

      await save();

      expect(result.current.refusalCount).toBe(2);
    });

    it('should forget them once it is saved', async () => {
      saveDocumentSpy.mockRejectedValueOnce(refusal);
      const { result, edit, save } = renderEditor();
      edit();
      await save();
      saveDocumentSpy.mockResolvedValueOnce(document(4, edited));

      await save();

      expect(result.current.problems).toEqual([]);
      expect(result.current.notice).toBe(EditorNotice.Saved);
    });

    it('should keep them when the next save gets no reply', async () => {
      saveDocumentSpy.mockRejectedValueOnce(refusal);
      const { result, edit, save } = renderEditor();
      edit();
      await save();
      saveDocumentSpy.mockRejectedValueOnce(noReply);
      fetchDocumentSpy.mockRejectedValueOnce(noReply);

      await save();

      expect(result.current.problems).toEqual([missingTitle]);
    });

    it('should not send a number that was not understood', async () => {
      const { result, edit, save } = renderEditor();
      edit({ ...opened, position: NaN });

      await save();

      expect(saveDocumentSpy).not.toHaveBeenCalled();
      expect(result.current.problems).toEqual([
        { path: 'position', code: UnsendableCode.NotWholeNumber },
      ]);
      expect(result.current.refusalCount).toBe(1);
      expect(result.current.notice).toBeUndefined();
    });

    it('should keep the others when a number was not understood', async () => {
      saveDocumentSpy.mockRejectedValueOnce(refusal);
      const { result, edit, save } = renderEditor();
      edit();
      await save();
      edit({ ...edited, position: NaN });

      await save();

      expect(result.current.problems).toEqual([
        missingTitle,
        { path: 'position', code: UnsendableCode.NotWholeNumber },
      ]);
    });

    it('should name each number once', async () => {
      const { result, edit, save } = renderEditor();
      edit({ ...opened, position: NaN });
      await save();

      await save();

      expect(result.current.problems).toHaveLength(1);
    });

    it('should forget them when the latest version is opened', async () => {
      saveDocumentSpy.mockRejectedValueOnce(refusal);
      const { result, edit, save } = renderEditor();
      edit();
      await save();
      fetchDocumentSpy.mockResolvedValueOnce(document(4, edited));

      await act(() => result.current.openLatest());

      expect(result.current.problems).toEqual([]);
    });
  });

  describe('no reply comes', () => {
    it('should count as saved when the edit has arrived', async () => {
      saveDocumentSpy.mockRejectedValue(noReply);
      fetchDocumentSpy.mockResolvedValue(document(4, edited));
      const { result, edit, save } = renderEditor();
      edit();

      await save();

      expect(fetchDocumentSpy).toHaveBeenCalledExactlyOnceWith(target);
      expect(result.current.problem).toBeUndefined();
      expect(result.current.saved.revision).toBe(4);
    });

    it.each([
      ['has not arrived', () => Promise.resolve(document(3))],
      ['cannot be looked for', () => Promise.reject(noReply)],
    ])('should say so when the edit %s', async (_case, reply) => {
      saveDocumentSpy.mockRejectedValue(noReply);
      fetchDocumentSpy.mockImplementation(reply);
      const { result, edit, save } = renderEditor();
      edit();

      await save();

      expect(result.current.problem?.code).toBe(LocalProblemCode.NoReply);
      expect(result.current.hasConflict).toBe(false);
      expect(saveDocumentSpy).toHaveBeenCalledOnce();
    });

    it('should take back an edit that may have arrived', async () => {
      saveDocumentSpy.mockRejectedValueOnce(noReply);
      fetchDocumentSpy.mockRejectedValueOnce(noReply);
      const { result, edit, save } = renderEditor();
      edit();
      await save();
      edit(opened);
      saveDocumentSpy.mockRejectedValueOnce(outdated);
      fetchDocumentSpy.mockResolvedValueOnce(document(4, edited));
      saveDocumentSpy.mockResolvedValueOnce(document(5));

      await save();

      expect(saveDocumentSpy).toHaveBeenLastCalledWith({
        ...target,
        revision: 4,
        content: opened,
      });
      expect(result.current.saved.revision).toBe(5);
      expect(result.current.notice).toBe(EditorNotice.Saved);
    });

    it('should not count as taken back while the edit may still arrive', async () => {
      saveDocumentSpy.mockRejectedValue(noReply);
      fetchDocumentSpy.mockResolvedValue(document(3));
      const { result, edit, save } = renderEditor();
      edit();
      await save();
      edit(opened);

      await save();

      expect(result.current.problem?.code).toBe(LocalProblemCode.NoReply);
      expect(result.current.notice).toBeUndefined();
    });

    it('should send nothing more once it is taken back', async () => {
      saveDocumentSpy.mockRejectedValueOnce(noReply);
      fetchDocumentSpy.mockRejectedValueOnce(noReply);
      const { edit, save } = renderEditor();
      edit();
      await save();
      edit(opened);
      saveDocumentSpy.mockResolvedValueOnce(document(4));
      await save();

      await save();

      expect(saveDocumentSpy).toHaveBeenCalledTimes(2);
    });

    it('should not know the outcome when looking for it is refused', async () => {
      saveDocumentSpy.mockRejectedValueOnce(noReply);
      fetchDocumentSpy.mockRejectedValueOnce(failure(RefusalCode.AdminOnly));
      const { result, edit, save } = renderEditor();
      edit();
      await save();
      expect(result.current.problem?.code).toBe(LocalProblemCode.NoReply);
      edit(opened);
      saveDocumentSpy.mockResolvedValueOnce(document(4));

      await save();

      expect(saveDocumentSpy).toHaveBeenCalledTimes(2);
    });

    it('should save a later edit over the one that arrived late', async () => {
      saveDocumentSpy.mockRejectedValueOnce(noReply);
      fetchDocumentSpy.mockRejectedValueOnce(noReply);
      const { result, edit, save } = renderEditor();
      edit();
      await save();
      edit(foreign);
      saveDocumentSpy.mockRejectedValueOnce(outdated);
      fetchDocumentSpy.mockResolvedValueOnce(document(4, edited));
      saveDocumentSpy.mockResolvedValueOnce(document(5, foreign));

      await save();

      expect(saveDocumentSpy).toHaveBeenLastCalledWith({
        ...target,
        revision: 4,
        content: foreign,
      });
      expect(result.current.saved.revision).toBe(5);
    });
  });

  describe('there is a newer revision', () => {
    const meet = async (latest: ReturnType<typeof document>) => {
      saveDocumentSpy.mockRejectedValueOnce(outdated);
      fetchDocumentSpy.mockResolvedValueOnce(latest);
      const editor = renderEditor();
      editor.edit();
      await editor.save();
      return editor;
    };

    it('should be a conflict when somebody wrote something else', async () => {
      const { result } = await meet(document(4, foreign));

      expect(result.current.hasConflict).toBe(true);
      expect(result.current.problem).toBeUndefined();
      expect(result.current.draft).toEqual(edited);
      expect(saveDocumentSpy).toHaveBeenCalledOnce();
    });

    it('should not take a refused edit for its own', async () => {
      saveDocumentSpy.mockRejectedValue(outdated);
      fetchDocumentSpy.mockRejectedValueOnce(noReply);
      const { result, edit, save } = renderEditor();
      edit();
      await save();
      expect(result.current.problem?.code).toBe(LocalProblemCode.NoReply);
      edit(foreign);
      fetchDocumentSpy.mockResolvedValueOnce(document(4, edited));

      await save();

      expect(result.current.hasConflict).toBe(true);
      expect(saveDocumentSpy).toHaveBeenCalledTimes(2);
    });

    it('should save when the content is still the one that was opened', async () => {
      saveDocumentSpy.mockResolvedValue(document(6, edited));

      const { result } = await meet(document(5));

      expect(result.current.saved.revision).toBe(6);
      expect(result.current.hasConflict).toBe(false);
    });

    it('should be a conflict when it was published meanwhile', async () => {
      const { result } = await meet(document(4, opened, true));

      expect(result.current.hasConflict).toBe(true);
      expect(saveDocumentSpy).toHaveBeenCalledOnce();
    });

    it('should count as saved when somebody wrote the same', async () => {
      const { result } = await meet(document(4, edited));

      expect(result.current.saved.revision).toBe(4);
      expect(result.current.hasConflict).toBe(false);
    });

    it('should be a conflict when somebody brought back an earlier content', async () => {
      saveDocumentSpy.mockResolvedValueOnce(document(4, edited));
      const { result, edit, save } = renderEditor();
      edit();
      await save();
      edit(foreign);
      saveDocumentSpy.mockRejectedValueOnce(outdated);
      fetchDocumentSpy.mockResolvedValueOnce(document(5, opened));

      await save();

      expect(result.current.hasConflict).toBe(true);
      expect(saveDocumentSpy).toHaveBeenCalledTimes(2);
    });

    it('should open the latest in place of the edit', async () => {
      const { result } = await meet(document(4, foreign));
      fetchDocumentSpy.mockResolvedValueOnce(document(5, foreign));

      await act(() => result.current.openLatest());

      expect(result.current.draft).toEqual(foreign);
      expect(result.current.saved.revision).toBe(5);
      expect(result.current.hasConflict).toBe(false);
      expect(result.current.hasChanges).toBe(false);
      expect(result.current.notice).toBe(EditorNotice.LatestOpened);
    });
  });

  describe('document is removed', () => {
    it('should delete the revision that was read', async () => {
      const { result } = renderEditor();

      await result.current.remove();

      expect(deleteDocumentSpy).toHaveBeenCalledExactlyOnceWith({
        ...target,
        revision: 3,
      });
    });

    it('should succeed when it is gone already', async () => {
      deleteDocumentSpy.mockRejectedValue(failure(RefusalCode.NotFound));
      const { result } = renderEditor();

      await expect(result.current.remove()).resolves.toBeUndefined();
    });

    it('should succeed without a reply when it is gone', async () => {
      deleteDocumentSpy.mockRejectedValue(noReply);
      fetchDocumentSpy.mockRejectedValue(failure(RefusalCode.NotFound));
      const { result } = renderEditor();

      await expect(result.current.remove()).resolves.toBeUndefined();
    });

    it.each([
      ['is still there', () => Promise.resolve(document(3))],
      ['cannot be looked for', () => Promise.reject(new Error('offline'))],
    ])('should fail without a reply when it %s', async (_case, reply) => {
      deleteDocumentSpy.mockRejectedValue(noReply);
      fetchDocumentSpy.mockImplementation(reply);
      const { result } = renderEditor();

      await expect(result.current.remove()).rejects.toBe(noReply);
    });

    it('should pass a refusal on', async () => {
      const refusal = failure(RefusalCode.TopicInUse);
      deleteDocumentSpy.mockRejectedValue(refusal);
      const { result } = renderEditor();

      await expect(result.current.remove()).rejects.toBe(refusal);
      expect(fetchDocumentSpy).not.toHaveBeenCalled();
    });
  });
});
