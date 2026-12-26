import ResultPanel from 'common/components/ResultPanel';
import { ResultKind } from 'common/components/ResultPanel/constants';
import takeLostFocus from 'common/utils/takeLostFocus';
import * as locales from 'modules/course/pages/ActivityPage/locales';
import styles from './styles.module.css';
import type { EditedExerciseNoticeProps } from './types';

/** Says that an answer was not counted, as the exercise was edited. */
export default function EditedExerciseNotice({
  isShown,
}: EditedExerciseNoticeProps) {
  return (
    <div className={styles.notice} role="status">
      {isShown && (
        <ResultPanel kind={ResultKind.Ungraded} ref={takeLostFocus}>
          {locales.EXERCISE_CHANGED}
        </ResultPanel>
      )}
    </div>
  );
}
