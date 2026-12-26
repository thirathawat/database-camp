import BackLink from 'common/components/BackLink';
import * as locales from 'modules/course/locales';
import { SitePath } from 'modules/root/paths';
import LessonSteps from './components/LessonSteps';
import styles from './styles.module.css';
import type { LessonHeaderProps } from './types';

/** The top of a lesson and of its activities. */
export default function LessonHeader({
  title,
  eyebrow,
  ...steps
}: LessonHeaderProps) {
  return (
    <header className={styles.header}>
      <BackLink to={SitePath.Course}>{locales.BACK_TO_COURSE}</BackLink>
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h1>{title}</h1>
      <LessonSteps {...steps} />
    </header>
  );
}
