import { lazy } from 'react';
import type { RouteObject } from 'react-router';
import LeaderboardPage from 'modules/account/pages/LeaderboardPage';
import ProfilePage from 'modules/account/pages/ProfilePage';
import RegisterPage from 'modules/account/pages/RegisterPage';
import ResetPasswordPage from 'modules/account/pages/ResetPasswordPage';
import SignInPage from 'modules/account/pages/SignInPage';
import ActivityPage from 'modules/course/pages/ActivityPage';
import CoursePage from 'modules/course/pages/CoursePage';
import LessonPage from 'modules/course/pages/LessonPage';
import ExamPage from 'modules/exam/pages/ExamPage';
import ExamsPage from 'modules/exam/pages/ExamsPage';
import ResultPage from 'modules/exam/pages/ResultPage';
import GuestOnly from 'modules/root/components/GuestOnly';
import RequireAccount from 'modules/root/components/RequireAccount';
import RequireAdmin from 'modules/root/components/RequireAdmin';
import Shell from 'modules/root/components/Shell';
import ErrorPage from 'modules/root/pages/ErrorPage';
import NotFoundPage from 'modules/root/pages/NotFoundPage';
import WelcomePage from 'modules/root/pages/WelcomePage';
import { SitePath } from 'modules/root/paths';

const ContentPage = lazy(() => import('modules/admin/pages/ContentPage'));
const NewExamPage = lazy(() => import('modules/admin/pages/NewExamPage'));
const NewLessonPage = lazy(() => import('modules/admin/pages/NewLessonPage'));
const NewTopicPage = lazy(() => import('modules/admin/pages/NewTopicPage'));
const TopicPage = lazy(() => import('modules/admin/pages/TopicPage'));

// The pages of an editor share a draft, which is lost if one of them fails to
// load later, so an editor opens only once all of them are there.
const loadLessonPages = () =>
  Promise.all([
    import('modules/admin/pages/LessonEditorPage'),
    import('modules/admin/pages/LessonFormPage'),
    import('modules/admin/pages/LessonActivityPage'),
  ]);
const LessonEditorPage = lazy(async () => (await loadLessonPages())[0]);
const LessonFormPage = lazy(async () => (await loadLessonPages())[1]);
const LessonActivityPage = lazy(async () => (await loadLessonPages())[2]);

const loadExamPages = () =>
  Promise.all([
    import('modules/admin/pages/ExamEditorPage'),
    import('modules/admin/pages/ExamFormPage'),
    import('modules/admin/pages/ExamQuestionPage'),
  ]);
const ExamEditorPage = lazy(async () => (await loadExamPages())[0]);
const ExamFormPage = lazy(async () => (await loadExamPages())[1]);
const ExamQuestionPage = lazy(async () => (await loadExamPages())[2]);

const routes: RouteObject[] = [
  {
    element: <Shell />,
    children: [
      {
        errorElement: <ErrorPage />,
        children: [
          {
            element: <GuestOnly />,
            children: [
              { path: SitePath.Welcome, element: <WelcomePage /> },
              { path: SitePath.SignIn, element: <SignInPage /> },
              { path: SitePath.Register, element: <RegisterPage /> },
            ],
          },
          {
            element: <RequireAccount />,
            children: [
              { path: SitePath.Course, element: <CoursePage /> },
              { path: SitePath.Lesson, element: <LessonPage /> },
              { path: SitePath.Activity, element: <ActivityPage /> },
              { path: SitePath.Leaderboard, element: <LeaderboardPage /> },
              { path: SitePath.Profile, element: <ProfilePage /> },
              { path: SitePath.Exams, element: <ExamsPage /> },
              { path: SitePath.Exam, element: <ExamPage /> },
              { path: SitePath.Result, element: <ResultPage /> },
              {
                element: <RequireAdmin />,
                children: [
                  { path: SitePath.Admin, element: <ContentPage /> },
                  { path: SitePath.NewTopic, element: <NewTopicPage /> },
                  { path: SitePath.Topic, element: <TopicPage /> },
                  { path: SitePath.NewLesson, element: <NewLessonPage /> },
                  {
                    path: SitePath.AdminLesson,
                    element: <LessonEditorPage />,
                    children: [
                      { index: true, element: <LessonFormPage /> },
                      {
                        path: SitePath.AdminActivity,
                        element: <LessonActivityPage />,
                      },
                    ],
                  },
                  { path: SitePath.NewExam, element: <NewExamPage /> },
                  {
                    path: SitePath.AdminExam,
                    element: <ExamEditorPage />,
                    children: [
                      { index: true, element: <ExamFormPage /> },
                      {
                        path: SitePath.AdminQuestion,
                        element: <ExamQuestionPage />,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          // Open to everyone: a link also works for somebody who is signed in.
          { path: SitePath.ResetPassword, element: <ResetPasswordPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];

export default routes;
