import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { ExamKind, Role, SessionStatus } from 'modules/api/constants';
import SessionContext from 'modules/api/contexts/SessionContext';
import type { Attempt, Session } from 'modules/api/types';
import type { ResultProps } from 'modules/exam/pages/ResultPage/types';

describe('<ResultActions />', async () => {
  vi.doMock('modules/exam/pages/ResultPage/components/CourseNextStep', () => ({
    default: ({ attempt }: ResultProps) => (
      <p data-exam={attempt.examId}>ขั้นต่อไปของคอร์ส</p>
    ),
  }));

  const { default: ResultActions } = await import('.');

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
  const renderActions = (
    kind: ExamKind,
    isPassed?: boolean,
    session: Session = signedIn,
  ) =>
    render(
      <SessionContext value={session}>
        <MemoryRouter>
          <ResultActions
            attempt={{ kind, isPassed, examId: 'some-exam' } as Attempt}
          />
        </MemoryRouter>
      </SessionContext>,
    );
  const links = () =>
    screen
      .queryAllByRole('link')
      .map((link) => [
        link.textContent,
        link.getAttribute('href'),
        link.className.includes('nextStep'),
      ]);
  const courseStep = () => screen.queryByText('ขั้นต่อไปของคอร์ส');

  describe.each([
    { name: 'placement test', kind: ExamKind.Placement, isPassed: undefined },
    { name: 'passed topic exam', kind: ExamKind.Topic, isPassed: true },
  ])('$name', ({ kind, isPassed }) => {
    describe('display', () => {
      it('should offer only the next step of the course', () => {
        renderActions(kind, isPassed);

        expect(courseStep()?.getAttribute('data-exam')).toBe('some-exam');
        expect(links()).toEqual([]);
      });
    });
  });

  describe('failed topic exam', () => {
    describe('display', () => {
      it('should also offer the exam again as a plain button', () => {
        renderActions(ExamKind.Topic, false);

        expect(courseStep()).not.toBeNull();
        expect(links()).toEqual([
          ['ทำแบบทดสอบอีกครั้ง', '/exams/some-exam', false],
        ]);
        expect(screen.getByRole('link').className).toContain('soft');
      });
    });
  });

  describe('passed final exam', () => {
    describe('display', () => {
      it('should lead to the profile, where the badge is', () => {
        renderActions(ExamKind.Final, true);

        expect(links()).toEqual([
          ['ดูเหรียญตราที่โปรไฟล์', '/learners/learner-1', true],
        ]);
        expect(courseStep()).toBeNull();
      });

      it('should lead nowhere when the session ended', () => {
        renderActions(ExamKind.Final, true, {
          status: SessionStatus.SignedOut,
          wasDeliberate: false,
        });

        expect(links()).toEqual([]);
      });
    });
  });

  describe('failed final exam', () => {
    describe('display', () => {
      it('should offer the exam again, and the course as a link', () => {
        renderActions(ExamKind.Final, false);

        expect(links()).toEqual([
          ['ทำแบบทดสอบอีกครั้ง', '/exams/some-exam', true],
          ['ไปที่คอร์สเรียน', '/course', false],
        ]);
        expect(courseStep()).toBeNull();
      });
    });
  });
});
