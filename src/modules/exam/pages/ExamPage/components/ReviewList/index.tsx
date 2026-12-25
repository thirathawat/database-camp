import ReviewItem from 'modules/exam/pages/ExamPage/components/ReviewItem';
import { ALL_COMPLETE } from './locales';
import styles from './styles.module.css';
import type { ReviewListProps } from './types';

export default function ReviewList({
  checked,
  onOpenQuestion,
}: ReviewListProps) {
  if (checked.length === 0) {
    return <p>{ALL_COMPLETE}</p>;
  }
  return (
    <ul className={styles.list}>
      {checked.map((entry) => (
        <ReviewItem
          key={entry.question.id}
          checked={entry}
          onOpenQuestion={onOpenQuestion}
        />
      ))}
    </ul>
  );
}
