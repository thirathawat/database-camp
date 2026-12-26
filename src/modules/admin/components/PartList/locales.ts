export const REMOVE = 'ลบ';
/** Thai words are written together, but not with a Latin one. */
export const remove = (name: string): string =>
  /^[a-z]/i.test(name) ? `${REMOVE} ${name}` : `${REMOVE}${name}`;
