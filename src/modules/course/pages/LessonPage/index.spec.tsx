import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LocalProblemCode, ResourceStatus } from 'modules/api/constants';
import type {
  Resource,
  UseResourceParams,
} from 'modules/api/hooks/useResource/types';
import type { FetchLessonParams } from 'modules/api/services/fetchLesson/types';
import readSample from 'modules/api/testUtils/readSample';
import type { UseReloadAfterEarlierRequestParams } from 'modules/course/hooks/useReloadAfterEarlierRequest/types';
import type { Lesson } from 'modules/api/types';

describe('<LessonPage />', async () => {
  const reloadSpy = vi.fn();
  const fetchLessonSpy = vi.fn<(params: FetchLessonParams) => void>();
  const useResourceSpy =
    vi.fn<(params: UseResourceParams<Lesson>) => Resource<Lesson>>();
  const useRememberLessonSpy = vi.fn<(lessonId: string) => void>();
  vi.doMock('modules/api/hooks/useResource', () => ({
    default: useResourceSpy,
  }));
  vi.doMock('modules/api/services/fetchLesson', () => ({
    default: fetchLessonSpy,
  }));
  vi.doMock('./hooks/useRememberLesson', () => ({
    default: useRememberLessonSpy,
  }));

  const useReloadSpy =
    vi.fn<(params: UseReloadAfterEarlierRequestParams) => void>();
  vi.doMock('modules/course/hooks/useReloadAfterEarlierRequest', () => ({
    default: useReloadSpy,
  }));

  const { default: LessonPage } = await import('.');

  const lesson = readSample('responses/lesson.json') as Lesson;
  const ready: Resource<Lesson> = {
    status: ResourceStatus.Ready,
    data: lesson,
    reload: reloadSpy,
    isReloading: false,
  };
  const failed = (isReloading = false): Resource<Lesson> => ({
    status: ResourceStatus.Failed,
    problem: { code: LocalProblemCode.NoReply },
    reload: reloadSpy,
    isReloading,
  });

  const page = () => (
    <MemoryRouter initialEntries={['/lessons/hotel']}>
      <Link to="/lessons/school">บทเรียนอื่น</Link>
      <Routes>
        <Route path="/lessons/:lessonId" element={<LessonPage />} />
      </Routes>
    </MemoryRouter>
  );

  const title = () => screen.getByRole('heading', { level: 1 }).textContent;
  const button = (name: string) => screen.getByRole('button', { name });

  const reloadParams = () => useReloadSpy.mock.lastCall?.[0];

  beforeEach(() => {
    useResourceSpy.mockReturnValue(ready);
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should load the lesson of the address and remember it', async () => {
        render(page());
        const { signal } = new AbortController();

        await useResourceSpy.mock.lastCall?.[0].load(signal);

        expect(useResourceSpy.mock.lastCall?.[0].key).toBe('hotel');
        expect(fetchLessonSpy).toHaveBeenCalledExactlyOnceWith({
          lessonId: 'hotel',
          signal,
        });
        expect(useRememberLessonSpy).toHaveBeenLastCalledWith('hotel');
        expect(title()).toBe('Designing a hotel');
      });
    });

    describe('event', () => {
      it('should load and remember another lesson', async () => {
        render(page());

        await userEvent
          .setup()
          .click(screen.getByRole('link', { name: 'บทเรียนอื่น' }));

        expect(useResourceSpy.mock.lastCall?.[0].key).toBe('school');
        expect(useRememberLessonSpy).toHaveBeenLastCalledWith('school');
      });
    });
  });

  describe('lesson is loading', () => {
    describe('display', () => {
      it('should show only that it is loading', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.Loading });

        render(page());

        expect(screen.getByRole('status')).toBeDefined();
        expect(screen.queryByRole('heading')).toBeNull();
      });
    });
  });

  describe('lesson is not there', () => {
    describe('display', () => {
      it('should say so and lead to the course', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.NotFound });

        render(page());

        expect(title()).toBe('ไม่มีบทเรียนนี้ หรือปิดไปแล้ว');
        expect(
          screen
            .getByRole('link', { name: 'ไปที่คอร์สเรียน' })
            .getAttribute('href'),
        ).toBe('/course');
      });
    });
  });

  describe('lesson could not be loaded', () => {
    describe('event', () => {
      it('should say so and load it again', async () => {
        useResourceSpy.mockReturnValue(failed());
        render(page());
        expect(screen.getByRole('alert').textContent).toContain(
          'โหลดบทเรียนไม่สำเร็จ',
        );
        expect(title()).toBe('บทเรียน');

        await userEvent.setup().click(button('ลองอีกครั้ง'));

        expect(reloadSpy).toHaveBeenCalledOnce();
      });
    });
  });

  describe('an earlier page sent a request', () => {
    describe('display', () => {
      it('should load again once it is over', () => {
        render(page());

        expect(reloadParams()).toEqual({
          pageKey: 'hotel',
          onReload: reloadSpy,
        });
      });

      it('should have nothing to load again while it is loading', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.Loading });

        render(page());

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
});
