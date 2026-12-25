import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  LocalProblemCode,
  NextStepKind,
  ResourceStatus,
  Role,
  SessionStatus,
} from 'modules/api/constants';
import SessionContext from 'modules/api/contexts/SessionContext';
import type {
  Resource,
  UseResourceParams,
} from 'modules/api/hooks/useResource/types';
import type { LoadParams, Course, Session } from 'modules/api/types';
import readSample from 'modules/api/testUtils/readSample';
import type { UseReloadAfterEarlierRequestParams } from 'modules/course/hooks/useReloadAfterEarlierRequest/types';

describe('<CoursePage />', async () => {
  const reloadSpy = vi.fn();
  const fetchCourseSpy = vi.fn<(params: LoadParams) => void>();
  const useResourceSpy =
    vi.fn<(params: UseResourceParams<Course>) => Resource<Course>>();
  vi.doMock('modules/api/hooks/useResource', () => ({
    default: useResourceSpy,
  }));
  vi.doMock('modules/api/services/fetchCourse', () => ({
    default: fetchCourseSpy,
  }));

  const useReloadSpy =
    vi.fn<(params: UseReloadAfterEarlierRequestParams) => void>();
  vi.doMock('modules/course/hooks/useReloadAfterEarlierRequest', () => ({
    default: useReloadSpy,
  }));

  const { default: CoursePage } = await import('.');

  const course = readSample('responses/course.json') as Course;
  const signedIn: Session = {
    status: SessionStatus.SignedIn,
    account: {
      id: 'learner-1',
      name: 'Mint',
      email: 'mint@example.com',
      role: Role.Learner,
      points: 30,
    },
  };

  const ready = (data = course): Resource<Course> => ({
    status: ResourceStatus.Ready,
    data,
    reload: reloadSpy,
    isReloading: false,
  });
  const failed = (isReloading = false): Resource<Course> => ({
    status: ResourceStatus.Failed,
    problem: { code: LocalProblemCode.NoReply },
    reload: reloadSpy,
    isReloading,
  });

  const page = (session: Session = signedIn) => (
    <SessionContext value={session}>
      <MemoryRouter>
        <CoursePage />
      </MemoryRouter>
    </SessionContext>
  );

  const title = () => screen.getByRole('heading', { level: 1 }).textContent;
  const button = (name: string) => screen.getByRole('button', { name });

  const reloadParams = () => useReloadSpy.mock.lastCall?.[0];

  beforeEach(() => {
    useResourceSpy.mockReturnValue(ready());
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should load the course', async () => {
        render(page());
        const { signal } = new AbortController();

        await useResourceSpy.mock.lastCall?.[0].load(signal);

        expect(fetchCourseSpy).toHaveBeenCalledExactlyOnceWith({ signal });
      });

      it('should show the next step and the topics', () => {
        render(page());

        expect(screen.getByRole('link', { name: 'เรียนต่อ' })).toBeDefined();
        expect(title()).toBe('Designing a hotel');
        expect(screen.getByRole('region', { name: 'Keys' })).toBeDefined();
      });
    });
  });

  describe('all is done', () => {
    describe('display', () => {
      it('should lead to the own profile', () => {
        useResourceSpy.mockReturnValue(
          ready({ ...course, nextStep: { kind: NextStepKind.Profile } }),
        );

        render(page());

        const link = screen.getByRole('link', { name: 'ดูโปรไฟล์' });
        expect(link.getAttribute('href')).toBe('/learners/learner-1');
      });
    });
  });

  describe('course is loading', () => {
    describe('display', () => {
      it('should show only that it is loading', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.Loading });

        render(page());

        expect(screen.getByRole('status')).toBeDefined();
        expect(screen.queryByRole('heading')).toBeNull();
      });
    });
  });

  describe('course could not be loaded', () => {
    describe('event', () => {
      it('should say so and load it again', async () => {
        useResourceSpy.mockReturnValue(failed());
        render(page());
        expect(screen.getByRole('alert').textContent).toContain(
          'โหลดคอร์สเรียนไม่สำเร็จ',
        );
        expect(title()).toBe('คอร์สเรียน');

        await userEvent.setup().click(button('ลองอีกครั้ง'));

        expect(reloadSpy).toHaveBeenCalledOnce();
      });
    });
  });

  describe('address of the course is not there', () => {
    describe('display', () => {
      it('should say that it could not be loaded', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.NotFound });

        render(page());

        expect(screen.getByText('โหลดคอร์สเรียนไม่สำเร็จ')).toBeDefined();
        expect(title()).toBe('คอร์สเรียน');
      });
    });
  });

  describe('session ended', () => {
    describe('display', () => {
      it('should show nothing of the learner', () => {
        render(page({ status: SessionStatus.SignedOut, wasDeliberate: false }));

        expect(screen.queryByRole('link')).toBeNull();
        expect(screen.queryByRole('heading')).toBeNull();
      });
    });
  });

  describe('an earlier page sent a request', () => {
    describe('display', () => {
      it('should load again once it is over', () => {
        render(page());

        expect(reloadParams()).toEqual({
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
