/** Every address of the site, as docs/design.md lists them. */
export enum SitePath {
  Welcome = '/',
  SignIn = '/login',
  Register = '/register',
  ResetPassword = '/reset-password',
  Course = '/course',
  Lesson = '/lessons/:lessonId',
  Activity = '/lessons/:lessonId/activities/:activityId',
  Exams = '/exams',
  Exam = '/exams/:examId',
  Result = '/attempts/:attemptId',
  Leaderboard = '/leaderboard',
  Profile = '/learners/:learnerId',
  Admin = '/admin',
  NewTopic = '/admin/topics/new',
  Topic = '/admin/topics/:topicId',
}
