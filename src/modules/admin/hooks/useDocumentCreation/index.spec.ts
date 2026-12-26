import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  ContentCollection,
  LocalProblemCode,
  RefusalCode,
} from 'modules/api/constants';

describe('useDocumentCreation()', async () => {
  const createDocumentSpy = vi.fn();
  const fetchDocumentsSpy = vi.fn();
  const saveDocumentSpy = vi.fn();
  vi.doMock('modules/api/services/createDocument', () => ({
    default: createDocumentSpy,
  }));
  vi.doMock('modules/api/services/fetchDocuments', () => ({
    default: fetchDocumentsSpy,
  }));
  vi.doMock('modules/api/services/saveDocument', () => ({
    default: saveDocumentSpy,
  }));

  const { default: ApiError } = await import('modules/api/utils/ApiError');
  const { default: useDocumentCreation } = await import('.');

  const collection = ContentCollection.Topics;
  const content = { title: 'Keys', summary: '', position: 3 };
  const edited = { ...content, title: 'All keys' };
  const noReply = new ApiError({ code: LocalProblemCode.NoReply });
  const document = (id: string, saved = content) => ({
    id,
    revision: 1,
    isPublished: false,
    content: saved,
  });
  const known = document('known');
  const renderCreation = () =>
    renderHook(() => useDocumentCreation({ collection, known: [known] })).result
      .current;

  describe('server replies', () => {
    it('should create the document without looking for it', async () => {
      createDocumentSpy.mockResolvedValue(document('new'));

      const created = await renderCreation().create(content);

      expect(created).toEqual(document('new'));
      expect(createDocumentSpy).toHaveBeenCalledExactlyOnceWith({
        collection,
        content,
      });
      expect(fetchDocumentsSpy).not.toHaveBeenCalled();
    });
  });

  describe('server refuses the document', () => {
    it('should pass the refusal on without looking for it', async () => {
      const refusal = new ApiError({ code: RefusalCode.TooLarge });
      createDocumentSpy.mockRejectedValue(refusal);

      await expect(renderCreation().create(content)).rejects.toBe(refusal);

      expect(fetchDocumentsSpy).not.toHaveBeenCalled();
    });

    it('should send it again without looking for it', async () => {
      const { create } = renderCreation();
      createDocumentSpy.mockRejectedValueOnce(
        new ApiError({ code: RefusalCode.TooLarge }),
      );
      await create(content).catch(() => {});
      createDocumentSpy.mockResolvedValue(document('new'));

      await create(content);

      expect(createDocumentSpy).toHaveBeenCalledTimes(2);
      expect(fetchDocumentsSpy).not.toHaveBeenCalled();
    });
  });

  describe('no reply comes', () => {
    it('should succeed when the document was created after all', async () => {
      createDocumentSpy.mockRejectedValue(noReply);
      fetchDocumentsSpy.mockResolvedValue([known, document('new')]);

      const created = await renderCreation().create(content);

      expect(created).toEqual(document('new'));
      expect(fetchDocumentsSpy).toHaveBeenCalledExactlyOnceWith({ collection });
    });

    it.each([
      ['only an older one is the same', [known]],
      ['only another one is new', [known, document('new', edited)]],
    ])('should fail when %s', async (_case, documents) => {
      createDocumentSpy.mockRejectedValue(noReply);
      fetchDocumentsSpy.mockResolvedValue(documents);

      await expect(renderCreation().create(content)).rejects.toBe(noReply);
    });

    it('should fail when looking for it fails too', async () => {
      createDocumentSpy.mockRejectedValue(noReply);
      fetchDocumentsSpy.mockRejectedValue(new Error('offline'));

      await expect(renderCreation().create(content)).rejects.toBe(noReply);
    });
  });

  describe('it is tried again', () => {
    const failOnce = async () => {
      const creation = renderCreation();
      createDocumentSpy.mockRejectedValueOnce(noReply);
      fetchDocumentsSpy.mockRejectedValueOnce(new Error('offline'));
      await creation.create(content).catch(() => {});
      return creation;
    };

    it('should not create a second one', async () => {
      const { create } = await failOnce();
      fetchDocumentsSpy.mockResolvedValue([known, document('new')]);

      const created = await create(content);

      expect(created).toEqual(document('new'));
      expect(createDocumentSpy).toHaveBeenCalledOnce();
      expect(saveDocumentSpy).not.toHaveBeenCalled();
    });

    it('should save what was edited meanwhile into the one created', async () => {
      const { create } = await failOnce();
      fetchDocumentsSpy.mockResolvedValue([known, document('new')]);
      saveDocumentSpy.mockResolvedValue(document('new', edited));

      const created = await create(edited);

      expect(created).toEqual(document('new', edited));
      expect(createDocumentSpy).toHaveBeenCalledOnce();
      expect(saveDocumentSpy).toHaveBeenCalledExactlyOnceWith({
        collection,
        documentId: 'new',
        revision: 1,
        content: edited,
      });
    });

    it('should find the one created after an edit got no reply', async () => {
      const { create } = await failOnce();
      fetchDocumentsSpy.mockResolvedValueOnce([known, document('new')]);
      saveDocumentSpy.mockRejectedValueOnce(noReply);
      await create(edited).catch(() => {});
      fetchDocumentsSpy.mockResolvedValue([known, document('new', edited)]);

      await create(content);

      expect(createDocumentSpy).toHaveBeenCalledOnce();
      expect(saveDocumentSpy).toHaveBeenLastCalledWith({
        collection,
        documentId: 'new',
        revision: 1,
        content,
      });
    });

    it('should fail when only the earlier content has arrived', async () => {
      const { create } = await failOnce();
      fetchDocumentsSpy.mockResolvedValueOnce([known]);
      createDocumentSpy.mockRejectedValueOnce(noReply);
      fetchDocumentsSpy.mockResolvedValueOnce([known, document('new')]);

      await expect(create(edited)).rejects.toBe(noReply);
    });

    it('should leave the earlier one alone when both have arrived', async () => {
      const { create } = await failOnce();
      fetchDocumentsSpy.mockResolvedValueOnce([known]);
      createDocumentSpy.mockRejectedValueOnce(noReply);
      fetchDocumentsSpy.mockResolvedValueOnce([
        known,
        document('new'),
        document('newer', edited),
      ]);

      await create(edited);

      expect(createDocumentSpy).toHaveBeenCalledTimes(2);
      expect(saveDocumentSpy).not.toHaveBeenCalled();
    });

    it('should save into neither when the edited one is there', async () => {
      const { create } = await failOnce();
      fetchDocumentsSpy.mockResolvedValueOnce([known]);
      createDocumentSpy.mockRejectedValueOnce(noReply);
      fetchDocumentsSpy.mockRejectedValueOnce(new Error('offline'));
      await create(edited).catch(() => {});
      fetchDocumentsSpy.mockResolvedValue([
        known,
        document('new'),
        document('newer', edited),
      ]);

      await create(edited);

      expect(saveDocumentSpy).not.toHaveBeenCalled();
    });

    it('should create it when it is not there', async () => {
      const { create } = await failOnce();
      fetchDocumentsSpy.mockResolvedValue([known]);
      createDocumentSpy.mockResolvedValue(document('new'));

      await create(content);

      expect(createDocumentSpy).toHaveBeenCalledTimes(2);
    });

    it('should create nothing while it cannot look', async () => {
      const { create } = await failOnce();
      fetchDocumentsSpy.mockRejectedValue(noReply);

      await expect(create(content)).rejects.toBe(noReply);

      expect(createDocumentSpy).toHaveBeenCalledOnce();
    });
  });
});
