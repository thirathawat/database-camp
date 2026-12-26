import ResultPanel from 'common/components/ResultPanel';
import { ResultKind } from 'common/components/ResultPanel/constants';
import * as locales from 'modules/course/pages/ActivityPage/locales';
import focusUnlessMovedOn from 'modules/course/utils/focusUnlessMovedOn';
import styles from './styles.module.css';
import type { EditedExerciseNoticeProps } from './types';

const focusNotice = (notice: HTMLParagraphElement | null) =>
  focusUnlessMovedOn({ target: notice });

/** Says that an answer was not counted, as the exercise was edited. */
export default function EditedExerciseNotice({
  isShown,
}: EditedExerciseNoticeProps) {
  return (
    <div className={styles.notice} role="status">
      {isShown && (
        <ResultPanel kind={ResultKind.Ungraded} ref={focusNotice}>
          {locales.EXERCISE_CHANGED}
        </ResultPanel>
      )}
    </div>
  );
}
