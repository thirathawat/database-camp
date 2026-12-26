export const title = (kind: string): string => `ลบ${kind}นี้`;
export const note = (kind: string, document: string): string =>
  `${kind}หายจาก${document}เมื่อบันทึก${document}`;
export const remove = (kind: string): string => `ลบ${kind}`;
export const question = (kind: string, name: string): string =>
  `ลบ${kind} “${name}” ไหม`;
export const confirm = (document: string): string => `ลบจาก${document}`;
export const KEEP = 'ไม่ลบ';
