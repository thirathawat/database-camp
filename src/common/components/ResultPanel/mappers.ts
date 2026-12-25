import {
  CircleAlert,
  CircleCheck,
  CircleX,
  type LucideIcon,
} from 'lucide-react';
import type { CharacterMood } from 'common/components/Character/types';
import { ResultKind } from './constants';

export const ICON_MAPPER: Record<ResultKind, LucideIcon> = {
  [ResultKind.Right]: CircleCheck,
  [ResultKind.Wrong]: CircleX,
  [ResultKind.Ungraded]: CircleAlert,
};

/** The character only stands beside a graded answer. */
export const MOOD_MAPPER: Partial<Record<ResultKind, CharacterMood>> = {
  [ResultKind.Right]: 'smile',
  [ResultKind.Wrong]: 'think',
};
