import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ExamKind,
  LocalProblemCode,
  NextStepKind,
  Role,
  SessionStatus,
} from 'modules/api/constants';
import SessionContext from 'modules/api/contexts/SessionContext';
import type { Attempt, Course, Session } from 'modules/api/types';
import ApiError from 'modules/api/utils/ApiError';

describe('<CourseNextStep />', async () => {
  const fetchCourseSpy = vi.fn<() => Promise<Course>>();
  vi.doMock('modules/api/services/fetchCourse', () => ({
    default: fetchCourseSpy,
  }));

  const { default: CourseNextStep } = await import('.');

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
  const lesson = (id: string) => ({
    id,
    title: `${id} lesson`,
    activityCount: 1,
    completedCount: 0,
    hasVideo: false,
  });
  const topic = (id: string, lessonIds: string[]) => ({
    id,
    title: id,
    summary: '',
    isRecommended: false,
    lessons: lessonIds.map(lesson),
  });
  const course: Course = {
    topics: [topic('design', ['hotel', 'school']), topic('keys', [])],
    nextStep: { kind: NextStepKind.Exam, id: 'er-exam', title: 'ER exam' },
  };
  const attempt = (overrides: Partial<Attempt> = {}) =>
    ({
      kind: ExamKind.Topic,
      topicId: 'design',
      isPassed: true,
      ...overrides,
    }) as Attempt;

  const renderStep = (value: Attempt, session: Session = signedIn) =>
    render(
      <SessionContext value={session}>
        <MemoryRouter>
          <CourseNextStep attempt={value} />
        </MemoryRouter>
      </SessionContext>,
    );
  const expectStep = async (name: string, href: string, title: string) => {
    const link = await screen.findByRole('link', { name });
    expect(link.getAttribute('href')).toBe(href);
    expect(link.className).toContain('nextStep');
    expect(
      document.getElementById(link.getAttribute('aria-describedby') ?? '')
        ?.textContent,
    ).toBe(`ขั้นต่อไป: ${title}`);
  };

  beforeEach(() => {
    fetchCourseSpy.mockResolvedValue(course);
  });

  describe.each([
    { name: 'a topic exam was passed', result: attempt() },
    {
      name: 'the placement test was taken',
      result: attempt({
        kind: ExamKind.Placement,
        topicId: undefined,
        isPassed: undefined,
      }),
    },
    {
      name: 'the failed topic has no lesson',
      result: attempt({ topicId: 'keys', isPassed: false }),
    },
    {
      name: 'the failed topic is gone',
      result: attempt({ topicId: 'gone', isPassed: false }),
    },
  ])('$name', ({ result }) => {
    describe('display', () => {
      it('should lead to the next step of the course', async () => {
        renderStep(result);

        await expectStep('ทำแบบทดสอบ', '/exams/er-exam', 'ER exam');
      });
    });
  });

  describe('course is on its way', () => {
    describe('display', () => {
      it('should say that it is loading', () => {
        fetchCourseSpy.mockReturnValue(new Promise(() => {}));

        renderStep(attempt());

        expect(screen.getByRole('status')).toBeDefined();
        expect(screen.queryByRole('link')).toBeNull();
      });
    });
  });

  describe('a topic exam was failed', () => {
    describe('display', () => {
      it('should lead to the first lesson of the topic', async () => {
        renderStep(attempt({ isPassed: false }));

        await expectStep(
          'ทบทวนบทเรียนแรกของหัวข้อ',
          '/lessons/hotel',
          'hotel lesson',
        );
      });
    });
  });

  describe('everything is done', () => {
    describe('display', () => {
      it('should lead to the profile without a title', async () => {
        fetchCourseSpy.mockResolvedValue({
          ...course,
          nextStep: { kind: NextStepKind.Profile },
        });

        renderStep(attempt());

        const link = await screen.findByRole('link', { name: 'ดูโปรไฟล์' });
        expect(link.getAttribute('href')).toBe('/learners/learner-1');
        expect(link.hasAttribute('aria-describedby')).toBe(false);
      });
    });
  });

  describe('course could not be loaded', () => {
    describe('event', () => {
      it('should say so and load it again, keeping the focus', async () => {
        let reply: (loaded: Course) => void = () => {};
        fetchCourseSpy
          .mockRejectedValueOnce(
            new ApiError({ code: LocalProblemCode.NoReply }),
          )
          .mockReturnValueOnce(
            new Promise((resolve) => {
              reply = resolve;
            }),
          );
        const { container } = renderStep(attempt());
        const retry = await screen.findByRole('button', {
          name: 'ลองอีกครั้ง',
        });
        expect(screen.getByRole('alert').textContent).toContain(
          'โหลดขั้นต่อไปไม่สำเร็จ',
        );
        expect(screen.queryByRole('link')).toBeNull();

        await userEvent.click(retry);
        expect(screen.getByRole('button', { name: 'กำลังลองอีกครั้ง' })).toBe(
          retry,
        );
        await act(async () => reply(course));

        await expectStep('ทำแบบทดสอบ', '/exams/er-exam', 'ER exam');
        expect(screen.queryByRole('alert')).toBeNull();
        expect(document.activeElement).toBe(container.firstElementChild);
      });
    });
  });

  describe('session ended', () => {
    describe('display', () => {
      it('should lead nowhere', async () => {
        renderStep(attempt(), {
          status: SessionStatus.SignedOut,
          wasDeliberate: false,
        });
        await vi.waitFor(() => expect(screen.queryByRole('status')).toBeNull());

        expect(screen.queryByRole('link')).toBeNull();
      });
    });
  });
});
