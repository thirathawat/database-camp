import type { PartFieldsProps } from 'modules/admin/components/PartList/types';

export interface TextItemProps extends PartFieldsProps<string> {
  errorMessage?: string;
}
