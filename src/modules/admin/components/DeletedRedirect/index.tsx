import { Navigate } from 'react-router';
import * as locales from 'modules/admin/locales';
import { DOCUMENT_NAME_MAPPER } from 'modules/admin/mappers';
import type { ContentPageState } from 'modules/admin/types';
import { SitePath } from 'modules/root/paths';
import type { DeletedRedirectProps } from './types';

/** Shows the list in place of the page of a document that was deleted. */
export default function DeletedRedirect({
  collection,
  title,
}: DeletedRedirectProps) {
  const name = DOCUMENT_NAME_MAPPER[collection];
  const state: ContentPageState = {
    notice: locales.deleted(name, locales.nameTitle(name, title)),
  };

  return <Navigate to={SitePath.Admin} state={state} replace />;
}
