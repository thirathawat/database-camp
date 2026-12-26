import { generatePath, useNavigate } from 'react-router';
import createId from 'common/utils/createId';
import AddPartButton from 'modules/admin/components/AddPartButton';
import PartLinks from 'modules/admin/components/PartLinks';
import * as adminLocales from 'modules/admin/locales';
import { EXERCISE_KIND_MAPPER } from 'modules/admin/mappers';
import { SitePath } from 'modules/root/paths';
import { USUAL_POINTS } from './constants';
import * as locales from './locales';
import type { ActivityListProps } from './types';

/** The activities of a lesson, each edited on a page of its own. */
export default function ActivityList({
  lessonId,
  activities,
  errorMessage,
  onChange,
}: ActivityListProps) {
  const navigate = useNavigate();
  const toPage = (activityId: string) =>
    generatePath(SitePath.AdminActivity, { lessonId, activityId });

  const parts = activities.map((activity) => ({
    id: activity.id,
    title: adminLocales.nameActivity(activity.title),
    detail: locales.detail(
      activity.exercise
        ? EXERCISE_KIND_MAPPER[activity.exercise.kind]
        : undefined,
      activity.points,
    ),
    to: toPage(activity.id),
    activity,
  }));

  const handleReorder = (reordered: typeof parts) => {
    onChange(reordered.map(({ activity }) => activity));
  };
  const handleAdd = () => {
    const id = createId();
    onChange([
      ...activities,
      {
        id,
        title: '',
        story: '',
        prompt: '',
        points: USUAL_POINTS,
        exercise: null,
        hints: [],
      },
    ]);
    void navigate(toPage(id));
  };

  return (
    <>
      {activities.length === 0 && <p>{locales.EMPTY}</p>}
      {activities.length > 1 && <p>{locales.ORDER_NOTE}</p>}
      <PartLinks
        parts={parts}
        nameOf={adminLocales.activityAt}
        onReorder={handleReorder}
      />
      <AddPartButton
        path="activities"
        errorMessage={errorMessage}
        onClick={handleAdd}
      >
        {locales.ADD}
      </AddPartButton>
    </>
  );
}
