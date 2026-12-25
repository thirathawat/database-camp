import { BookOpen, ChartColumn, FileText, User } from 'lucide-react';
import * as locales from 'modules/root/locales';
import { SitePath } from 'modules/root/paths';

/** The places of docs/design.md, each with the pages below it. */
export const NAVIGATION_ITEMS = [
  {
    label: locales.COURSE,
    path: SitePath.Course,
    Icon: BookOpen,
    childPaths: [SitePath.Lesson, SitePath.Activity],
  },
  {
    label: locales.EXAMS,
    path: SitePath.Exams,
    Icon: FileText,
    childPaths: [SitePath.Exam, SitePath.Result],
  },
  {
    label: locales.LEADERBOARD,
    path: SitePath.Leaderboard,
    Icon: ChartColumn,
    childPaths: [],
  },
  {
    label: locales.PROFILE,
    path: SitePath.Profile,
    Icon: User,
    childPaths: [],
  },
];
