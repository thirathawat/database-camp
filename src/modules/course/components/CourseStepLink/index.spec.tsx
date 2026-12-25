import { render, screen, waitFor } from '@testing-library/react';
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
import type { LoadParams, Course, NextStep, Session } from 'modules/api/types';

describe('<CourseStepLink />', async () => {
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

  const { default: CourseStepLink } = await import('.');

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

  const ready = (nextStep: NextStep): Resource<Course> => ({
    status: ResourceStatus.Ready,
    data: { topics: [], nextStep },
    reload: reloadSpy,
    isReloading: false,
  });
  const failed = (isReloading = false): Resource<Course> => ({
    status: ResourceStatus.Failed,
    problem: { code: LocalProblemCode.NoReply },
    reload: reloadSpy,
    isReloading,
  });
  const exam: NextStep = {
    kind: NextStepKind.Exam,
    id: 'design-exam',
    title: 'ท้ายหัวข้อออกแบบ',
  };

  const part = (session: Session = signedIn) => (
    <SessionContext value={session}>
      <MemoryRouter>
        <p>ส่วนอื่นของหน้า</p>
        <CourseStepLink />
      </MemoryRouter>
    </SessionContext>
  );

  const button = (name: string) => screen.getByRole('button', { name });

  beforeEach(() => {
    useResourceSpy.mockReturnValue(ready(exam));
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should load the course', async () => {
        render(part());
        const { signal } = new AbortController();

        await useResourceSpy.mock.lastCall?.[0].load(signal);

        expect(fetchCourseSpy).toHaveBeenCalledExactlyOnceWith({ signal });
      });

      it('should lead where the course leads, and say what that is', () => {
        render(part());

        const link = screen.getByRole('link', { name: 'ทำแบบทดสอบ' });
        expect(link.getAttribute('href')).toBe('/exams/design-exam');
        expect(
          document.getElementById(link.getAttribute('aria-describedby') ?? '')
            ?.textContent,
        ).toBe('ขั้นต่อไป: ท้ายหัวข้อออกแบบ');
      });
    });
  });

  describe('everything is done', () => {
    describe('display', () => {
      it('should lead to the own profile without a title', () => {
        useResourceSpy.mockReturnValue(ready({ kind: NextStepKind.Profile }));

        render(part());

        const link = screen.getByRole('link', { name: 'ดูโปรไฟล์' });
        expect(link.getAttribute('href')).toBe('/learners/learner-1');
        expect(screen.queryByText(/ขั้นต่อไป/)).toBeNull();
        expect(link.hasAttribute('aria-describedby')).toBe(false);
      });
    });
  });

  describe('course is loading', () => {
    describe('display', () => {
      it('should say that it is loading', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.Loading });

        render(part());

        expect(screen.getByRole('status')).toBeDefined();
        expect(screen.queryByRole('link')).toBeNull();
      });
    });
  });

  describe('course could not be loaded', () => {
    describe('event', () => {
      it('should say so and load it again', async () => {
        useResourceSpy.mockReturnValue(failed());
        render(part());
        expect(screen.getByRole('alert').textContent).toContain(
          'โหลดขั้นต่อไปไม่สำเร็จ',
        );

        await userEvent.setup().click(button('ลองอีกครั้ง'));

        expect(reloadSpy).toHaveBeenCalledOnce();
      });
    });
  });

  describe('nobody is signed in any more', () => {
    describe('display', () => {
      it('should lead nowhere', () => {
        render(part({ status: SessionStatus.SignedOut, wasDeliberate: false }));

        expect(screen.queryByRole('link')).toBeNull();
      });
    });
  });

  describe('loading is tried again', () => {
    describe('display', () => {
      it('should keep the focus on the button, then at this part', async () => {
        useResourceSpy.mockReturnValue(failed());
        const { rerender } = render(part());
        button('ลองอีกครั้ง').focus();

        useResourceSpy.mockReturnValue(failed(true));
        rerender(part());
        expect(document.activeElement).toBe(button('กำลังลองอีกครั้ง'));
        useResourceSpy.mockReturnValue(ready(exam));
        rerender(part());

        await waitFor(() =>
          expect(document.activeElement).not.toBe(document.body),
        );
        expect(
          document.activeElement?.contains(
            screen.getByRole('link', { name: 'ทำแบบทดสอบ' }),
          ),
        ).toBe(true);
        expect(
          document.activeElement?.contains(screen.getByText('ส่วนอื่นของหน้า')),
        ).toBe(false);
      });
    });
  });
});
