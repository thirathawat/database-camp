import { SessionStatus } from 'modules/api/constants';
import type { Session } from 'modules/api/types';

export const LOADING: Session = { status: SessionStatus.Loading };
