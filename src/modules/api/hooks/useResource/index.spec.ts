import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  LocalProblemCode,
  RefusalCode,
  ResourceStatus,
} from 'modules/api/constants';
import type { Resource } from './types';

interface Lesson {
  title: string;
}

describe('useResource()', async () => {
  const { default: useResource } = await import('.');
  const { default: ApiError } = await import('modules/api/utils/ApiError');

  const hotel = { title: 'Designing a hotel' };
  const school = { title: 'Designing a school' };
  const noReply = new ApiError({ code: LocalProblemCode.NoReply });
  const notFound = new ApiError({ code: RefusalCode.NotFound });

  /** A load that replies only when the test says so. */
  const stubLoad = () => {
    const replies: {
      resolve: (lesson: Lesson) => void;
      reject: (error: unknown) => void;
    }[] = [];
    const loadSpy = vi.fn<(signal: AbortSignal) => Promise<Lesson>>(
      () =>
        new Promise((resolve, reject) => {
          replies.push({ resolve, reject });
        }),
    );
    const resolve = (index: number, lesson: Lesson) =>
      act(async () => replies[index]?.resolve(lesson));
    const reject = (index: number, error: unknown) =>
      act(async () => replies[index]?.reject(error));
    return { loadSpy, resolve, reject };
  };

  const renderResource = () => {
    const { loadSpy, resolve, reject } = stubLoad();
    const view = renderHook(
      ({ lessonId }) =>
        useResource<Lesson>({
          key: lessonId,
          // NOTE: A new function on every render, as pages write it.
          load: (signal) => loadSpy(signal),
        }),
      { initialProps: { lessonId: 'hotel' } },
    );
    const reload = () =>
      act(() => {
        const resource: Resource<Lesson> = view.result.current;
        if ('reload' in resource) {
          resource.reload();
        }
      });
    return { ...view, loadSpy, resolve, reject, reload };
  };

  describe('normal behavior', () => {
    it('should be loading, then ready with the data', async () => {
      const { result, loadSpy, resolve } = renderResource();
      expect(result.current).toStrictEqual({ status: ResourceStatus.Loading });

      await resolve(0, hotel);

      expect(result.current).toMatchObject({
        status: ResourceStatus.Ready,
        data: hotel,
      });
      expect(loadSpy).toHaveBeenCalledOnce();
    });

    it('should load without a key', async () => {
      const { result } = renderHook(() =>
        useResource({ load: async () => hotel }),
      );

      await waitFor(() =>
        expect(result.current).toMatchObject({ data: hotel }),
      );
    });
  });

  describe('load fails', () => {
    it.each([
      ['the problem of the request', noReply, LocalProblemCode.NoReply],
      ['UNEXPECTED otherwise', new Error('bug'), RefusalCode.Unexpected],
    ])('should be failed with %s', async (_case, error, code) => {
      const { result, reject } = renderResource();

      await reject(0, error);

      expect(result.current).toMatchObject({
        status: ResourceStatus.Failed,
        problem: { code },
      });
    });

    it('should stay failed while it loads again, then be ready', async () => {
      const { result, resolve, reject, reload } = renderResource();
      await reject(0, noReply);
      expect(result.current).toMatchObject({ isReloading: false });

      reload();

      expect(result.current).toMatchObject({
        status: ResourceStatus.Failed,
        problem: { code: LocalProblemCode.NoReply },
        isReloading: true,
      });
      await resolve(1, hotel);
      expect(result.current).toMatchObject({
        status: ResourceStatus.Ready,
        data: hotel,
        isReloading: false,
      });
    });

    it('should be done loading when it fails again', async () => {
      const { result, reject, reload } = renderResource();
      await reject(0, noReply);
      reload();

      await reject(1, noReply);

      expect(result.current).toMatchObject({
        status: ResourceStatus.Failed,
        isReloading: false,
      });
    });

    it('should be not found when there is nothing to load', async () => {
      const { result, reject } = renderResource();

      await reject(0, notFound);

      expect(result.current).toStrictEqual({ status: ResourceStatus.NotFound });
    });
  });

  describe('data is loaded again', () => {
    const renderReady = async () => {
      const view = renderResource();
      await view.resolve(0, hotel);
      view.reload();
      return view;
    };

    it('should keep the data until the new data is there', async () => {
      const { result, resolve } = await renderReady();
      expect(result.current).toMatchObject({
        status: ResourceStatus.Ready,
        data: hotel,
      });

      await resolve(1, school);

      expect(result.current).toMatchObject({ data: school });
    });

    it('should keep the data and name the problem when that fails', async () => {
      const { result, reject } = await renderReady();

      await reject(1, noReply);

      expect(result.current).toMatchObject({
        status: ResourceStatus.Ready,
        data: hotel,
        reloadProblem: { code: LocalProblemCode.NoReply },
      });
      expect(result.current).toMatchObject({ isReloading: false });
    });

    it('should keep the problem until the next load is over', async () => {
      const { result, resolve, reject, reload } = await renderReady();
      await reject(1, noReply);

      reload();

      expect(result.current).toMatchObject({
        data: hotel,
        reloadProblem: { code: LocalProblemCode.NoReply },
        isReloading: true,
      });
      await resolve(2, school);
      expect(result.current).toHaveProperty('reloadProblem', undefined);
      expect(result.current).toMatchObject({
        data: school,
        isReloading: false,
      });
    });

    it('should be not found when it is gone meanwhile', async () => {
      const { result, reject } = await renderReady();

      await reject(1, notFound);

      expect(result.current).toStrictEqual({ status: ResourceStatus.NotFound });
    });
  });

  describe('key changes', () => {
    it('should be loading, not failed, for another key', async () => {
      const { result, rerender, reject } = renderResource();
      await reject(0, noReply);

      rerender({ lessonId: 'school' });

      expect(result.current).toStrictEqual({ status: ResourceStatus.Loading });
    });

    it('should cancel the previous load and drop its late reply', async () => {
      const { result, rerender, loadSpy, resolve } = renderResource();

      rerender({ lessonId: 'school' });
      await resolve(1, school);
      await resolve(0, hotel);

      expect(loadSpy.mock.calls[0]?.[0].aborted).toBe(true);
      expect(result.current).toMatchObject({ data: school });
    });

    it('should drop a late failure of the previous load', async () => {
      const { result, rerender, resolve, reject } = renderResource();

      rerender({ lessonId: 'school' });
      await resolve(1, school);
      await reject(0, noReply);

      expect(result.current).toMatchObject({ data: school });
      expect(result.current).toHaveProperty('reloadProblem', undefined);
    });

    it.each([
      [
        'failure',
        (load: ReturnType<typeof renderResource>) => load.reject(0, noReply),
      ],
      [
        'data',
        (load: ReturnType<typeof renderResource>) => load.resolve(0, hotel),
      ],
    ])(
      'should load afresh, without the old %s, when the key comes back',
      async (_case, settle) => {
        const view = renderResource();
        await settle(view);

        view.rerender({ lessonId: 'school' });
        view.rerender({ lessonId: 'hotel' });

        expect(view.result.current).toStrictEqual({
          status: ResourceStatus.Loading,
        });
        await view.resolve(2, hotel);
        expect(view.result.current).toMatchObject({
          status: ResourceStatus.Ready,
          data: hotel,
        });
      },
    );

    it('should not render the new key with the old data even once', async () => {
      const { loadSpy, resolve } = stubLoad();
      const rendered: { lessonId: string; resource: Resource<Lesson> }[] = [];
      const { rerender } = renderHook(
        ({ lessonId }) => {
          const resource = useResource<Lesson>({
            key: lessonId,
            load: loadSpy,
          });
          rendered.push({ lessonId, resource });
        },
        { initialProps: { lessonId: 'hotel' } },
      );
      await resolve(0, hotel);

      rerender({ lessonId: 'school' });

      const ofSchool = rendered.filter(({ lessonId }) => lessonId === 'school');
      expect(ofSchool).not.toHaveLength(0);
      ofSchool.forEach(({ resource }) =>
        expect(resource).toStrictEqual({ status: ResourceStatus.Loading }),
      );
    });

    it('should not show the data of the previous key', async () => {
      const { result, rerender, resolve, reject } = renderResource();
      await resolve(0, hotel);

      rerender({ lessonId: 'school' });

      expect(result.current).toStrictEqual({ status: ResourceStatus.Loading });
      await reject(1, noReply);
      expect(result.current).toMatchObject({ status: ResourceStatus.Failed });
    });
  });

  describe('hook is unmounted', () => {
    it('should cancel the load', () => {
      const { unmount, loadSpy } = renderResource();

      unmount();

      expect(loadSpy.mock.calls[0]?.[0].aborted).toBe(true);
    });
  });
});
