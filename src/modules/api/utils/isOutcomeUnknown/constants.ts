import { LocalProblemCode, RefusalCode } from 'modules/api/constants';
import type { Problem } from 'modules/api/types';

export const UNKNOWN_OUTCOME_CODES: Problem['code'][] = [
  LocalProblemCode.NoReply,
  LocalProblemCode.ReplyUnreadable,
  RefusalCode.Unexpected,
];
