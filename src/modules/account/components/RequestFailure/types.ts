import type { Problem } from 'modules/api/types';

export interface RequestFailureProps {
  code: Problem['code'];
  onRetry: () => void;
}
