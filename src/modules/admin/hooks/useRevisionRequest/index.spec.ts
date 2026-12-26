import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RefusalCode } from 'modules/api/constants';

describe('useRevisionRequest()', async () => {
  const { default: ApiError } = await import('modules/api/utils/ApiError');
  const { default: useRevisionRequest } = await import('.');

  const outdated = new ApiError({ code: RefusalCode.RevisionChanged });
  const renderRequest = () =>
    renderHook(({ revision }) => useRevisionRequest(revision), {
      initialProps: { revision: 1 },
    });

  it('should follow a request', async () => {
    const { result } = renderRequest();

    act(() => void result.current.send(() => new Promise(() => {})));

    expect(result.current.isSending).toBe(true);
    expect(result.current.problem).toBeUndefined();
  });

  it('should drop the problem once the page has another version', async () => {
    const { result, rerender } = renderRequest();
    await act(() => result.current.send(() => Promise.reject(outdated)));
    expect(result.current.problem?.code).toBe(RefusalCode.RevisionChanged);

    rerender({ revision: 2 });

    expect(result.current.problem).toBeUndefined();
  });

  it('should tell the problem also when a save landed before it', async () => {
    const { result, rerender } = renderRequest();
    let refuse: (error: unknown) => void = () => {};
    act(
      () =>
        void result.current.send(
          () =>
            new Promise((_resolve, reject) => {
              refuse = reject;
            }),
        ),
    );
    rerender({ revision: 2 });

    await act(async () => refuse(outdated));

    expect(result.current.problem?.code).toBe(RefusalCode.RevisionChanged);
  });
});
