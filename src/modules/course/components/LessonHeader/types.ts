import type { LessonStepsProps } from './components/LessonSteps/types';

export interface LessonHeaderProps extends LessonStepsProps {
  /** The title of the page. */
  title: string;
  /** What the title belongs to, such as the topic of a lesson. */
  eyebrow: string;
}
