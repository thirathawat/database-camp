import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { Link, MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  LocalProblemCode,
  RefusalCode,
  ResourceStatus,
} from 'modules/api/constants';
import type {
  Resource,
  UseResourceParams,
} from 'modules/api/hooks/useResource/types';
import type { FetchLessonParams } from 'modules/api/services/fetchLesson/types';
import readSample from 'modules/api/testUtils/readSample';
import type { Lesson } from 'modules/api/types';
import { RequestKind } from 'modules/course/constants';
import type { ExclusiveRequest } from 'modules/course/hooks/useExclusiveRequest/types';
import type { UseReloadAfterEarlierRequestParams } from 'modules/course/hooks/useReloadAfterEarlierRequest/types';
import type { ActivityViewProps } from './components/ActivityView/types';

describe('<ActivityPage />', async () => {
  const reloadSpy = vi.fn();
  const fetchLessonSpy = vi.fn<(params: FetchLessonParams) => void>();
  const useResourceSpy =
    vi.fn<(params: UseResourceParams<Lesson>) => Resource<Lesson>>();
  const useExclusiveRequestSpy = vi.fn<() => ExclusiveRequest>();
  const useReloadSpy =
    vi.fn<(params: UseReloadAfterEarlierRequestParams) => void>();
  const ActivityViewSpy = vi.fn<(props: ActivityViewProps) => ReactNode>(
    ({ activity }) => <p>{activity.title}</p>,
  );

  vi.doMock('modules/api/hooks/useResource', () => ({
    default: useResourceSpy,
  }));
  vi.doMock('modules/api/services/fetchLesson', () => ({
    default: fetchLessonSpy,
  }));
  vi.doMock('modules/course/hooks/useExclusiveRequest', () => ({
    default: useExclusiveRequestSpy,
  }));
  vi.doMock('modules/course/hooks/useReloadAfterEarlierRequest', () => ({
    default: useReloadSpy,
  }));
  vi.doMock('./components/ActivityView', () => ({
    default: ActivityViewSpy,
  }));

  const { default: ActivityPage } = await import('.');

  const lesson = readSample('responses/lesson.json') as Lesson;
  const activity = lesson.activities.find(({ id }) => id === 'match');
  const requests: ExclusiveRequest = {
    pendingRequest: { kind: RequestKind.Answer },
    pendingKind: RequestKind.Answer,
    sendAs: vi.fn(),
  };

  const ready = (
    changes: Partial<
      Extract<Resource<Lesson>, { status: ResourceStatus.Ready }>
    > = {},
  ): Resource<Lesson> => ({
    status: ResourceStatus.Ready,
    data: lesson,
    reload: reloadSpy,
    isReloading: false,
    ...changes,
  });
  const failed = (isReloading = false): Resource<Lesson> => ({
    status: ResourceStatus.Failed,
    problem: { code: LocalProblemCode.NoReply },
    reload: reloadSpy,
    isReloading,
  });

  const page = (activityId = 'match') => (
    <MemoryRouter initialEntries={[`/lessons/hotel/activities/${activityId}`]}>
      <Link to="/lessons/hotel/activities/sort">อีกกิจกรรม</Link>
      <Routes>
        <Route
          path="/lessons/:lessonId/activities/:activityId"
          element={<ActivityPage />}
        />
      </Routes>
    </MemoryRouter>
  );

  const title = () => screen.getByRole('heading', { level: 1 }).textContent;
  const viewProps = () => ActivityViewSpy.mock.lastCall?.[0];
  const reloadParams = () => useReloadSpy.mock.lastCall?.[0];
  const button = (name: string) => screen.getByRole('button', { name });

  beforeEach(() => {
    useResourceSpy.mockReturnValue(ready());
    useExclusiveRequestSpy.mockReturnValue(requests);
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should load the lesson of the address', async () => {
        render(page());
        const { signal } = new AbortController();

        await useResourceSpy.mock.lastCall?.[0].load(signal);

        expect(useResourceSpy.mock.lastCall?.[0].key).toBe('hotel/match');
        expect(fetchLessonSpy).toHaveBeenCalledExactlyOnceWith({
          lessonId: 'hotel',
          signal,
        });
      });

      it('should give the activity of the address to its view', () => {
        render(page());

        expect(viewProps()).toEqual({
          lesson,
          activity,
          requests,
          onReload: reloadSpy,
          onActivityGone: expect.any(Function),
          isReloading: false,
        });
      });

      it('should load again after a request an earlier page sent', () => {
        render(page());

        expect(reloadParams()).toEqual({
          pageKey: 'hotel/match',
          onReload: reloadSpy,
        });
      });
    });
  });

  describe('lesson is loading', () => {
    describe('display', () => {
      it('should wait without a title, with nothing to load again', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.Loading });

        render(page());

        expect(screen.getByRole('status')).toBeDefined();
        expect(screen.queryByRole('heading')).toBeNull();
        expect(reloadParams()?.onReload).toBeUndefined();
      });
    });
  });

  describe('lesson cannot be loaded', () => {
    describe('event', () => {
      it('should say so and offer to try again', async () => {
        useResourceSpy.mockReturnValue(failed());
        render(page());
        expect(screen.getByRole('alert').textContent).toContain(
          'โหลดกิจกรรมไม่สำเร็จ',
        );
        expect(title()).toBe('กิจกรรม');

        await userEvent.setup().click(button('ลองอีกครั้ง'));

        expect(reloadSpy).toHaveBeenCalledOnce();
        expect(reloadParams()?.onReload).toBeUndefined();
      });
    });
  });

  describe('loading is tried again', () => {
    describe('display', () => {
      it('should say it is trying, and keep the focus on the button', () => {
        useResourceSpy.mockReturnValue(failed());
        const { rerender } = render(page());
        button('ลองอีกครั้ง').focus();

        useResourceSpy.mockReturnValue(failed(true));
        rerender(page());

        expect(document.activeElement).toBe(button('กำลังลองอีกครั้ง'));
      });
    });
  });

  describe('lesson is not there', () => {
    describe('display', () => {
      it('should say so', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.NotFound });

        render(page());

        expect(title()).toBe('ไม่มีบทเรียนนี้ หรือปิดไปแล้ว');
        expect(ActivityViewSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('activity is not in the lesson', () => {
    describe('display', () => {
      it('should say so', () => {
        render(page('gone'));

        expect(title()).toBe('ไม่มีกิจกรรมนี้ หรือปิดไปแล้ว');
        expect(ActivityViewSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('a request finds the lesson or activity gone', () => {
    const note = () => screen.queryByText('คำตอบที่ส่งยังไม่ได้นับผล');
    const heading = () => screen.getByRole('heading', { level: 1 });
    const withoutActivity = () =>
      ready({ data: { ...lesson, activities: [] } });
    const gone: [string, Resource<Lesson>][] = [
      ['lesson', { status: ResourceStatus.NotFound }],
      ['activity', withoutActivity()],
    ];
    const refuse = (requestKind: RequestKind) =>
      act(() => viewProps()?.onActivityGone(requestKind));

    describe('display', () => {
      it.each(gone)(
        'should say the answer was not counted, for a gone %s',
        (_what, outcome) => {
          const { rerender } = render(page());

          refuse(RequestKind.Answer);
          useResourceSpy.mockReturnValue(outcome);
          rerender(page());

          expect(note()).not.toBeNull();
          expect(document.activeElement).toBe(heading());
        },
      );

      it.each(gone)(
        'should go to the title after a hint, with no answer to tell of, for a gone %s',
        (_what, outcome) => {
          const { rerender } = render(page());

          refuse(RequestKind.Hint);
          useResourceSpy.mockReturnValue(outcome);
          rerender(page());

          expect(note()).toBeNull();
          expect(document.activeElement).toBe(heading());
        },
      );

      it.each(gone)(
        'should leave the focus and say nothing when no request found it, for a gone %s',
        (_what, outcome) => {
          useResourceSpy.mockReturnValue(outcome);

          render(page());

          expect(note()).toBeNull();
          expect(document.activeElement).toBe(document.body);
        },
      );
    });

    describe('event', () => {
      it('should still say so of the answer after a hint finds the same', () => {
        const { rerender } = render(page());

        refuse(RequestKind.Answer);
        refuse(RequestKind.Hint);
        useResourceSpy.mockReturnValue(withoutActivity());
        rerender(page());

        expect(note()).not.toBeNull();
      });

      it('should forget it once the activity is loaded again', () => {
        const { rerender } = render(page());
        refuse(RequestKind.Answer);
        useResourceSpy.mockReturnValue(withoutActivity());
        rerender(page());
        useResourceSpy.mockReturnValue(ready({ data: { ...lesson } }));
        rerender(page());

        useResourceSpy.mockReturnValue(withoutActivity());
        rerender(page());

        expect(note()).toBeNull();
        expect(document.activeElement).toBe(document.body);
      });

      it('should say so when the lesson was loaded while the answer was on its way', () => {
        const { rerender } = render(page());
        const sentOn = viewProps();
        useResourceSpy.mockReturnValue(ready({ data: { ...lesson } }));
        rerender(page());

        act(() => sentOn?.onActivityGone(RequestKind.Answer));
        useResourceSpy.mockReturnValue(withoutActivity());
        rerender(page());

        expect(note()).not.toBeNull();
        expect(document.activeElement).toBe(heading());
      });

      it('should not say so of a hint here after an answer to another activity', async () => {
        const { rerender } = render(page());
        const sentOn = viewProps();
        await userEvent
          .setup()
          .click(screen.getByRole('link', { name: 'อีกกิจกรรม' }));
        act(() => sentOn?.onActivityGone(RequestKind.Answer));

        refuse(RequestKind.Hint);
        useResourceSpy.mockReturnValue(withoutActivity());
        rerender(page());

        expect(note()).toBeNull();
      });

      it('should keep it to the page the answer was sent on', async () => {
        render(page());
        const sentOn = viewProps();
        await userEvent
          .setup()
          .click(screen.getByRole('link', { name: 'อีกกิจกรรม' }));
        useResourceSpy.mockReturnValue({ status: ResourceStatus.NotFound });
        screen.getByRole('link', { name: 'อีกกิจกรรม' }).blur();

        act(() => sentOn?.onActivityGone(RequestKind.Answer));

        expect(note()).toBeNull();
        expect(document.activeElement).toBe(document.body);
      });
    });
  });

  describe('lesson could not be loaded again', () => {
    describe('display', () => {
      it('should tell the view, and that it is being tried again', () => {
        const reloadProblem = { code: RefusalCode.Unexpected };
        useResourceSpy.mockReturnValue(
          ready({ reloadProblem, isReloading: true }),
        );

        render(page());

        expect(viewProps()?.reloadProblem).toBe(reloadProblem);
        expect(viewProps()?.isReloading).toBe(true);
      });
    });
  });
});
