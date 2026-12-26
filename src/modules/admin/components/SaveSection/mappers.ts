import { EditorNotice } from 'modules/admin/constants';
import * as locales from './locales';

/** What to say after an action, given what the document is called. */
export const NOTICE_MAPPER: Record<EditorNotice, (name: string) => string> = {
  [EditorNotice.Saved]: locales.saved,
  [EditorNotice.LatestOpened]: () => locales.LATEST_OPENED,
};
