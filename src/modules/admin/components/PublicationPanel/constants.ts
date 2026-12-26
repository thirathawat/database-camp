import * as locales from './locales';
import type { PublicationTexts } from './types';

/** What a draft says and offers. */
export const DRAFT_TEXTS: PublicationTexts = {
  state: locales.draft,
  action: locales.publish,
  working: locales.PUBLISHING,
  unconfirmed: locales.PUBLISH_UNCONFIRMED,
  changed: locales.withdrawn,
};

/** What a published document says and offers. */
export const LIVE_TEXTS: PublicationTexts = {
  state: locales.live,
  action: locales.withdraw,
  working: locales.WITHDRAWING,
  unconfirmed: locales.WITHDRAW_UNCONFIRMED,
  changed: locales.published,
};
