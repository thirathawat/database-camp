import { EXAM_KIND_MAPPER } from 'modules/admin/mappers';

/** The name of the kind of a draft, which may be one that is not known. */
export const KIND_NAME_MAPPER: Partial<Record<string, string>> =
  EXAM_KIND_MAPPER;
