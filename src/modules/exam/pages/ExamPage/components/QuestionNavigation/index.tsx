import Button from 'common/components/Button';
import * as locales from './locales';
import styles from './styles.module.css';
import type { QuestionNavigationProps } from './types';

export default function QuestionNavigation({
  previousId,
  nextId,
  onOpenQuestion,
  onReview,
}: QuestionNavigationProps) {
  const handlePrevious = () => {
    if (previousId) {
      onOpenQuestion(previousId);
    }
  };
  const handleNext = () => {
    if (nextId) {
      onOpenQuestion(nextId);
      return;
    }
    onReview();
  };

  return (
    <div className={styles.navigation}>
      {previousId && (
        <Button variant="soft" onClick={handlePrevious}>
          {locales.PREVIOUS}
        </Button>
      )}
      <Button variant="nextStep" onClick={handleNext}>
        {nextId ? locales.NEXT : locales.REVIEW}
      </Button>
      {nextId && (
        <Button variant="soft" onClick={onReview}>
          {locales.GO_TO_REVIEW}
        </Button>
      )}
    </div>
  );
}
