import { useEffectEvent, useId, useLayoutEffect, useRef } from 'react';
import Panel from 'common/components/Panel';
import { SessionStatus } from 'modules/api/constants';
import { useSessionContext } from 'modules/api/contexts/SessionContext';
import type { Hint } from 'modules/api/types';
import HintItem from 'modules/course/pages/ActivityPage/components/HintItem';
import { STALE_LESSON_CODES } from 'modules/course/pages/ActivityPage/constants';
import useHintOpening from 'modules/course/pages/ActivityPage/hooks/useHintOpening';
import * as locales from 'modules/course/pages/ActivityPage/locales';
import focusUnlessMovedOn from 'modules/course/utils/focusUnlessMovedOn';
import styles from './styles.module.css';
import type { HintListProps } from './types';

/** The hints of an activity, opened one after another. */
export default function HintList({
  activityId,
  hints,
  requests,
  onRefusal,
}: HintListProps) {
  const titleId = useId();
  const changeRef = useRef<HTMLParagraphElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const session = useSessionContext();
  const { openedTexts, failure, open } = useHintOpening({
    activityId,
    requests,
    onRefusal,
  });
  const hasChanged =
    failure !== undefined && STALE_LESSON_CODES.includes(failure.code);
  const textOf = (hint: Hint) => hint.text ?? openedTexts[hint.id];
  const nextIndex = hints.findIndex((hint) => textOf(hint) === undefined);

  const focusChange = useEffectEvent(() => {
    const index = hints.findIndex(({ id }) => id === failure?.hintId);
    focusUnlessMovedOn({
      target: changeRef.current,
      origin: listRef.current?.children[index],
    });
  });

  // NOTE: The hint that was asked for may be gone with the new lesson.
  useLayoutEffect(() => {
    if (hasChanged) {
      focusChange();
    }
  }, [hasChanged]);

  const handleHintOpen = (hint: Hint) => void open(hint);

  const isEmpty = hints.length === 0 && !hasChanged;
  // NOTE: Without a session the points are unknown, which is not the same as 0.
  if (isEmpty || session.status !== SessionStatus.SignedIn) {
    return null;
  }

  return (
    <Panel className={styles.hints} variant="part" aria-labelledby={titleId}>
      <h2 id={titleId}>{locales.HINTS}</h2>
      {hasChanged && (
        <p
          className={styles.changed}
          ref={changeRef}
          role="alert"
          tabIndex={-1}
        >
          {locales.HINT_CHANGED}
        </p>
      )}
      <ol className={styles.list} ref={listRef}>
        {hints.map((hint, index) => (
          <HintItem
            key={hint.id}
            hint={hint}
            number={index + 1}
            points={session.account.points}
            isNext={index === nextIndex}
            isNew={openedTexts[hint.id] !== undefined}
            text={textOf(hint)}
            pendingKind={requests.pendingKind}
            // NOTE: At another cost the learner has to be asked again.
            failureCode={
              !hasChanged &&
              failure?.hintId === hint.id &&
              failure.cost === hint.cost
                ? failure.code
                : undefined
            }
            onOpen={handleHintOpen}
          />
        ))}
      </ol>
    </Panel>
  );
}
