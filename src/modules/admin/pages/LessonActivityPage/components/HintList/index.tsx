import createId from 'common/utils/createId';
import PartList from 'modules/admin/components/PartList';
import * as adminLocales from 'modules/admin/locales';
import HintFields from 'modules/admin/pages/LessonActivityPage/components/HintFields';
import type { LessonHint } from 'modules/admin/types';
import * as locales from './locales';
import type { HintListProps } from './types';

const createHint = (): LessonHint => ({ id: createId(), text: '', cost: 0 });

/** The hints of an activity, in the order in which learners open them. */
export default function HintList({
  path,
  hints,
  onChange,
  errorOf,
}: HintListProps) {
  return (
    <PartList
      path={path}
      parts={hints}
      onChange={onChange}
      nameOf={adminLocales.hintAt}
      addLabel={locales.ADD}
      create={createHint}
    >
      {(props) => <HintFields {...props} errorOf={errorOf} />}
    </PartList>
  );
}
