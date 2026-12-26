import type { PartListProps } from 'modules/admin/components/PartList/types';
import type { ErrorOf } from 'modules/admin/types';

export interface TextListProps extends Pick<
  PartListProps<string>,
  'path' | 'onChange' | 'nameOf' | 'addLabel'
> {
  texts: string[];
  errorOf: ErrorOf;
}
