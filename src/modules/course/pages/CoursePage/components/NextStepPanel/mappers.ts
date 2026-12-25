import { NextStepKind } from 'modules/api/constants';
import * as locales from 'modules/course/pages/CoursePage/locales';

/** A lesson that is started says so instead. */
export const EYEBROW_MAPPER: Record<NextStepKind, string> = {
  [NextStepKind.PlacementTest]: locales.PLACEMENT_EYEBROW,
  [NextStepKind.Lesson]: locales.START_EYEBROW,
  [NextStepKind.Exam]: locales.EXAM_EYEBROW,
  [NextStepKind.Profile]: locales.PROFILE_EYEBROW,
};
