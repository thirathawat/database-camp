import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RequestKind } from 'modules/course/constants';
import type {
  ExclusiveRequest,
  PendingRequest,
} from 'modules/course/hooks/useExclusiveRequest/types';
import type { UseReloadAfterEarlierRequestParams } from './types';

describe('useReloadAfterEarlierRequest()', async () => {
  const useExclusiveRequestSpy = vi.fn<() => ExclusiveRequest>();
  vi.doMock('modules/course/hooks/useExclusiveRequest', () => ({
    default: useExclusiveRequestSpy,
  }));

  const { default: useReloadAfterEarlierRequest } = await import('.');

  const earlier = { kind: RequestKind.Answer };
  const own = { kind: RequestKind.Hint };

  interface Page extends UseReloadAfterEarlierRequestParams {
    /** The request under way as the page renders. */
    pendingRequest?: PendingRequest;
  }

  const under = ({ pendingRequest, ...params }: Page) => {
    useExclusiveRequestSpy.mockReturnValue({
      pendingRequest,
      sendAs: vi.fn(),
    });
    return params;
  };
  const renderPage = (page: Page) => {
    const { rerender } = renderHook(useReloadAfterEarlierRequest, {
      initialProps: under(page),
    });
    return { rerender: (next: Page) => rerender(under(next)) };
  };

  describe('page opens while an earlier request is under way', () => {
    it('should reload once that request is over', () => {
      const onReloadSpy = vi.fn();
      const page = { pageKey: 'choice', onReload: onReloadSpy };
      const { rerender } = renderPage({ ...page, pendingRequest: earlier });
      expect(onReloadSpy).not.toHaveBeenCalled();

      rerender(page);
      rerender({ ...page, pendingRequest: own });
      rerender(page);

      expect(onReloadSpy).toHaveBeenCalledOnce();
    });

    it('should wait until there is something to load again', () => {
      const onReloadSpy = vi.fn();
      const { rerender } = renderPage({
        pageKey: 'choice',
        pendingRequest: earlier,
      });

      rerender({ pageKey: 'choice' });
      rerender({ pageKey: 'choice', onReload: onReloadSpy });

      expect(onReloadSpy).toHaveBeenCalledOnce();
    });
  });

  describe('page has no key', () => {
    it('should reload once the earlier request is over', () => {
      const onReloadSpy = vi.fn();
      const { rerender } = renderPage({
        onReload: onReloadSpy,
        pendingRequest: earlier,
      });

      rerender({ onReload: onReloadSpy });

      expect(onReloadSpy).toHaveBeenCalledOnce();
    });
  });

  describe('request is sent by the page itself', () => {
    it('should not reload', () => {
      const onReloadSpy = vi.fn();
      const page = { pageKey: 'choice', onReload: onReloadSpy };
      const { rerender } = renderPage(page);

      rerender({ ...page, pendingRequest: own });
      rerender(page);

      expect(onReloadSpy).not.toHaveBeenCalled();
    });
  });

  describe('another page opens before the reply', () => {
    it('should reload that page once the request is over', () => {
      const onReloadSpy = vi.fn();
      const page = { pageKey: 'choice', onReload: onReloadSpy };
      const { rerender } = renderPage(page);
      rerender({ ...page, pendingRequest: own });

      rerender({ ...page, pageKey: 'match', pendingRequest: own });
      rerender({ ...page, pageKey: 'match' });

      expect(onReloadSpy).toHaveBeenCalledOnce();
    });
  });
});
