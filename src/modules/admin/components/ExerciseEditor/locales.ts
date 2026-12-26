export const KIND = 'ชนิดของแบบฝึกหัด';
export const CHOOSE_KIND = 'เลือกชนิด';
export const describeKind = (kind: string, task: string): string =>
  `${kind}: ${task}`;
export const NOT_EDITABLE = 'ยังแก้แบบฝึกหัดชนิดนี้ที่นี่ไม่ได้ เนื้อหาเดิมยังอยู่ครบ';
export const question = (kind: string): string => `เปลี่ยนเป็น “${kind}” ไหม`;
export const LOSS = 'สิ่งที่กรอกไว้ในแบบฝึกหัดนี้จะหายไป';
export const CHANGE = 'เปลี่ยนชนิด';
export const KEEP = 'ใช้ชนิดเดิม';
