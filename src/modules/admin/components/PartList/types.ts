import type { ReactNode } from 'react';
import type { ErrorOf } from 'modules/admin/types';

export interface PartListProps<Part> {
  /** The path of the list within the document, such as `activities[0].hints`. */
  path: string;
  parts: Part[];
  onChange: (parts: Part[]) => void;
  /** Names a part by its number, such as `คำใบ้ที่ 1`. */
  nameOf: (number: number) => string;
  addLabel: string;
  /** Each part is one field, with the button that removes it beside it. */
  isCompact?: boolean;
  /** Makes the part that is added. */
  create: () => Part;
  /** What is wrong with the list as a whole. */
  errorMessage?: string;
  /** What is wrong with one part as a whole. */
  partErrorOf?: ErrorOf;
  /** The fields of one part. */
  children: (props: PartFieldsProps<Part>) => ReactNode;
}

/** Props of the fields of one part. */
export interface PartFieldsProps<Part> {
  part: Part;
  /** The path of the part, which starts the `name` of its fields. */
  path: string;
  name: string;
  onChange: (part: Part) => void;
}
