import { render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { createMemoryRouter, Outlet } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { describe, expect, it, onTestFinished, vi } from 'vitest';

describe('routes', async () => {
  const stubPage = (name: string) => () => ({
    default: () => <p>{name}</p>,
  });
  const stubFrame = (name: string) => () => ({
    default: () => (
      <div data-testid={name}>
        <Outlet />
      </div>
    ),
  });
  const throwSpy = vi.fn();

  vi.doMock('modules/root/components/Shell', stubFrame('shell'));
  vi.doMock('modules/root/components/GuestOnly', stubFrame('guest'));
  vi.doMock('modules/root/components/RequireAccount', stubFrame('account'));
  vi.doMock('modules/root/components/RequireAdmin', () => ({
    default: () => (
      <div data-testid="admin">
        <Suspense>
          <Outlet />
        </Suspense>
      </div>
    ),
  }));
  vi.doMock('modules/admin/pages/ContentPage', stubPage('ContentPage'));
  vi.doMock('modules/admin/pages/NewTopicPage', stubPage('NewTopicPage'));
  vi.doMock('modules/admin/pages/LessonEditorPage', stubFrame('editor'));
  vi.doMock('modules/admin/pages/LessonFormPage', stubPage('LessonFormPage'));
  vi.doMock(
    'modules/admin/pages/LessonActivityPage',
    stubPage('LessonActivityPage'),
  );
  vi.doMock('modules/admin/pages/ExamEditorPage', stubFrame('editor'));
  vi.doMock('modules/admin/pages/ExamFormPage', stubPage('ExamFormPage'));
  vi.doMock(
    'modules/admin/pages/ExamQuestionPage',
    stubPage('ExamQuestionPage'),
  );
  vi.doMock('modules/root/pages/WelcomePage', stubPage('WelcomePage'));
  vi.doMock('modules/account/pages/SignInPage', stubPage('SignInPage'));
  vi.doMock('modules/account/pages/RegisterPage', stubPage('RegisterPage'));
  vi.doMock(
    'modules/account/pages/ResetPasswordPage',
    stubPage('ResetPasswordPage'),
  );
  vi.doMock(
    'modules/account/pages/LeaderboardPage',
    stubPage('LeaderboardPage'),
  );
  vi.doMock('modules/account/pages/ProfilePage', () => ({
    default: () => {
      throwSpy();
      return <p>ProfilePage</p>;
    },
  }));
  vi.doMock('modules/course/pages/CoursePage', stubPage('CoursePage'));
  vi.doMock('modules/course/pages/LessonPage', stubPage('LessonPage'));
  vi.doMock('modules/course/pages/ActivityPage', stubPage('ActivityPage'));
  vi.doMock('modules/exam/pages/ExamsPage', stubPage('ExamsPage'));
  vi.doMock('modules/exam/pages/ExamPage', stubPage('ExamPage'));
  vi.doMock('modules/exam/pages/ResultPage', stubPage('ResultPage'));
  vi.doMock('modules/root/pages/NotFoundPage', stubPage('NotFoundPage'));
  vi.doMock('modules/root/pages/ErrorPage', stubPage('ErrorPage'));

  const { default: routes } = await import('.');

  const renderAt = (path: string, pages = routes) => {
    const router = createMemoryRouter(pages, { initialEntries: [path] });
    render(<RouterProvider router={router} />);
    return router;
  };

  describe.each`
    path                                  | page                 | guard
    ${'/'}                                | ${'WelcomePage'}     | ${'guest'}
    ${'/login'}                           | ${'SignInPage'}      | ${'guest'}
    ${'/register'}                        | ${'RegisterPage'}    | ${'guest'}
    ${'/course'}                          | ${'CoursePage'}      | ${'account'}
    ${'/lessons/design-1'}                | ${'LessonPage'}      | ${'account'}
    ${'/lessons/design-1/activities/a-1'} | ${'ActivityPage'}    | ${'account'}
    ${'/exams'}                           | ${'ExamsPage'}       | ${'account'}
    ${'/exams/design-exam'}               | ${'ExamPage'}        | ${'account'}
    ${'/attempts/attempt-1'}              | ${'ResultPage'}      | ${'account'}
    ${'/leaderboard'}                     | ${'LeaderboardPage'} | ${'account'}
    ${'/learners/learner-1'}              | ${'ProfilePage'}     | ${'account'}
  `('path = $path', ({ path, page, guard }) => {
    it('should render the page behind its guard in the shell', () => {
      renderAt(path);

      const content = screen.getByText(page);
      expect(screen.getByTestId(guard).contains(content)).toBe(true);
      expect(screen.getByTestId('shell').contains(content)).toBe(true);
    });
  });

  describe.each`
    path                                   | page
    ${'/admin'}                            | ${'ContentPage'}
    ${'/admin/topics/new'}                 | ${'NewTopicPage'}
    ${'/admin/lessons/keys'}               | ${'LessonFormPage'}
    ${'/admin/lessons/keys/activities/a'}  | ${'LessonActivityPage'}
    ${'/admin/exams/design'}               | ${'ExamFormPage'}
    ${'/admin/exams/design/questions/q-1'} | ${'ExamQuestionPage'}
  `('path = $path, of the admin pages', ({ path, page }) => {
    it('should render the page for admins with an account', async () => {
      renderAt(path);

      const content = await screen.findByText(page);
      expect(screen.getByTestId('admin').contains(content)).toBe(true);
      expect(screen.getByTestId('account').contains(content)).toBe(true);
    });
  });

  describe.each`
    path                                   | missing
    ${'/admin/lessons/keys'}               | ${'LessonActivityPage'}
    ${'/admin/lessons/keys/activities/a'}  | ${'LessonFormPage'}
    ${'/admin/exams/design'}               | ${'ExamQuestionPage'}
    ${'/admin/exams/design/questions/q-1'} | ${'ExamFormPage'}
  `('$missing does not load, at $path', ({ path, missing }) => {
    it('should not open an editor that would lose a draft on the way there', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      vi.spyOn(console, 'warn').mockImplementation(() => {});
      vi.resetModules();
      vi.doMock(`modules/admin/pages/${missing}`, () => {
        throw new Error('offline');
      });
      onTestFinished(() => {
        vi.doMock(`modules/admin/pages/${missing}`, stubPage(missing));
      });
      const { default: freshRoutes } = await import('.');

      renderAt(path, freshRoutes);

      expect(await screen.findByText('ErrorPage')).toBeDefined();
      expect(screen.queryByTestId('editor')).toBeNull();
    });
  });

  describe('address is a password reset link', () => {
    it('should render the page without a guard, signed in or not', () => {
      renderAt('/reset-password#TOKEN-1');

      expect(
        screen
          .getByTestId('shell')
          .contains(screen.getByText('ResetPasswordPage')),
      ).toBe(true);
      expect(screen.queryByTestId('guest')).toBeNull();
      expect(screen.queryByTestId('account')).toBeNull();
    });
  });

  describe('address does not exist', () => {
    it('should render the page for that without a guard', () => {
      renderAt('/nowhere');

      expect(
        screen.getByTestId('shell').contains(screen.getByText('NotFoundPage')),
      ).toBe(true);
      expect(screen.queryByTestId('guest')).toBeNull();
      expect(screen.queryByTestId('account')).toBeNull();
    });
  });

  describe('a page throws while rendering', () => {
    it('should render the error page inside the shell', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      vi.spyOn(console, 'warn').mockImplementation(() => {});
      throwSpy.mockImplementation(() => {
        throw new Error('bug');
      });

      renderAt('/learners/learner-1');

      expect(
        screen.getByTestId('shell').contains(screen.getByText('ErrorPage')),
      ).toBe(true);
    });
  });
});
