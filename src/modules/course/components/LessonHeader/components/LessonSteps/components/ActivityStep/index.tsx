import { generatePath } from 'react-router';
import hiddenStyles from 'common/styles/visuallyHidden.module.css';
import StepLink from 'modules/course/components/LessonHeader/components/LessonSteps/components/StepLink';
import ProgressMarker from 'modules/course/components/ProgressMarker';
import * as locales from 'modules/course/locales';
import { SitePath } from 'modules/root/paths';
import type { ActivityStepProps } from './types';

/** An activity among the steps of its lesson, ticked once it is completed. */
export default function ActivityStep({
  lessonId,
  activity,
  number,
  isCurrent,
}: ActivityStepProps) {
  const { id, title, isCompleted } = activity;

  return (
    <StepLink
      to={generatePath(SitePath.Activity, { lessonId, activityId: id })}
      isCurrent={isCurrent}
      marker={
        <ProgressMarker
          number={number}
          doneLabel={isCompleted ? locales.COMPLETED_ACTIVITY : undefined}
        />
      }
    >
      {locales.activityName(number)}{' '}
      <span className={hiddenStyles.visuallyHidden}>{title}</span>
    </StepLink>
  );
}
