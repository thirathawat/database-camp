import type { GetControlIdParams } from './types';

/** The id of the element that holds a control of an exercise. */
export default function getControlId({
  id,
  control,
}: GetControlIdParams): string {
  return control ? `${id}-${control}` : id;
}
