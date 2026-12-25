import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import * as v from 'valibot';
import { describe, expect, it, vi } from 'vitest';
import {
  ATTEMPT_SCHEMA,
  ExamKind,
  LocalProblemCode,
  ResourceStatus,
  Role,
  SessionStatus,
} from 'modules/api/constants';
import SessionContext from 'modules/api/contexts/SessionContext';
import readSample from 'modules/api/testUtils/readSample';
import type {
  Resource,
  UseResourceParams,
} from 'modules/api/hooks/useResource/types';
import type { Attempt, Session } from 'modules/api/types';

describe('<ResultPage />', async () => {
  const reloadSpy = vi.fn();
  const fetchAttemptSpy = vi.fn();
  const useResourceSpy =
    vi.fn<(params: UseResourceParams<Attempt>) => Resource<Attempt>>();

  vi.doMock('modules/api/hooks/useResource', () => ({
    default: useResourceSpy,
  }));
  vi.doMock('modules/api/services/fetchAttempt', () => ({
    default: fetchAttemptSpy,
  }));
  vi.doMock('./components/CourseNextStep', () => ({
    default: () => <p>ขั้นต่อไปของคอร์ส</p>,
  }));
  vi.doMock('common/components/LoadingStatus', () => ({
    default: () => <p>กำลังโหลด</p>,
  }));

  const { default: ResultPage } = await import('.');

  const signedIn: Session = {
    status: SessionStatus.SignedIn,
    account: {
      id: 'learner-1',
      name: 'Mint',
      email: 'mint@example.com',
      role: Role.Learner,
      points: 0,
    },
  };
  const renderPage = () =>
    render(
      <SessionContext value={signedIn}>
        <MemoryRouter initialEntries={['/attempts/attempt-1']}>
          <Routes>
            <Route path="/attempts/:attemptId" element={<ResultPage />} />
          </Routes>
        </MemoryRouter>
      </SessionContext>,
    );
  const sample = v.parse(ATTEMPT_SCHEMA, readSample('responses/attempt.json'));
  const title = () => screen.getByRole('heading', { level: 1 }).textContent;
  const stubReady = (overrides: Partial<Attempt> = {}) =>
    useResourceSpy.mockReturnValue({
      status: ResourceStatus.Ready,
      isReloading: false,
      data: { ...sample, ...overrides },
      reload: reloadSpy,
    });

  describe('kind = PLACEMENT', () => {
    describe('display', () => {
      it('should show what the placement test recommends', () => {
        stubReady({
          kind: ExamKind.Placement,
          recommendedTopics: [{ id: 'keys', title: 'Keys' }],
        });

        renderPage();

        expect(title()).toBe('ผลแบบทดสอบก่อนเรียน');
        expect(screen.getByText('Keys').tagName).toBe('LI');
        expect(screen.getByText('Pair the words.')).toBeDefined();
      });
    });
  });

  describe('kind = TOPIC', () => {
    describe('display', () => {
      it('should show the verdict and what was wrong', () => {
        stubReady();

        renderPage();

        expect(title()).toBe('ผ่านแล้ว');
        expect(screen.getByText('ได้เหรียญตรา Designer')).toBeDefined();
        expect(screen.getByText('Pair the words.')).toBeDefined();
      });
    });
  });

  describe('kind = FINAL', () => {
    describe('display', () => {
      it('should lead to the badge on the profile', () => {
        stubReady({ kind: ExamKind.Final });

        renderPage();

        expect(title()).toBe('ผ่านแล้ว');
        expect(
          screen
            .getByRole('link', { name: 'ดูเหรียญตราที่โปรไฟล์' })
            .getAttribute('href'),
        ).toBe('/learners/learner-1');
      });
    });
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should load the attempt of the address', async () => {
        stubReady();
        renderPage();
        const { signal } = new AbortController();

        await useResourceSpy.mock.calls[0]?.[0].load(signal);

        expect(useResourceSpy.mock.calls[0]?.[0].key).toBe('attempt-1');
        expect(fetchAttemptSpy).toHaveBeenCalledExactlyOnceWith({
          attemptId: 'attempt-1',
          signal,
        });
      });
    });
  });

  describe('result is loading', () => {
    describe('display', () => {
      it('should show only that it is loading', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.Loading });

        renderPage();

        expect(screen.getByText('กำลังโหลด')).toBeDefined();
        expect(screen.queryByRole('heading')).toBeNull();
      });
    });
  });

  describe('result does not exist', () => {
    describe('display', () => {
      it('should say so and lead to the exams', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.NotFound });

        renderPage();

        expect(title()).toBe('ไม่มีผลแบบทดสอบนี้');
        expect(
          screen
            .getByRole('link', { name: 'ไปที่แบบทดสอบ' })
            .getAttribute('href'),
        ).toBe('/exams');
      });
    });
  });

  describe.each([
    {
      name: 'loading failed',
      isReloading: false,
      button: 'ลองอีกครั้ง',
      reloads: 1,
    },
    {
      name: 'it is loading again',
      isReloading: true,
      button: 'กำลังลองอีกครั้ง',
      reloads: 0,
    },
  ])('$name', ({ isReloading, button, reloads }) => {
    describe('event', () => {
      it('should say what could not be loaded and offer to try again', async () => {
        useResourceSpy.mockReturnValue({
          status: ResourceStatus.Failed,
          problem: { code: LocalProblemCode.NoReply },
          reload: reloadSpy,
          isReloading,
        });
        renderPage();

        expect(title()).toBe('ผลแบบทดสอบ');
        expect(screen.getByRole('alert').textContent).toContain(
          'โหลดผลแบบทดสอบไม่สำเร็จ',
        );
        await userEvent.click(screen.getByRole('button', { name: button }));

        expect(reloadSpy).toHaveBeenCalledTimes(reloads);
      });
    });
  });
});
