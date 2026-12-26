export const TEXT = 'เนื้อหา';
export const TEXT_RULE =
  'จัดรูปแบบด้วย Markdown เช่น ## หัวเรื่อง, **ตัวหนา** และ | ตาราง | ถ้าแก้แค่คำ ให้คงเครื่องหมายไว้';
export const VIDEO = 'ลิงก์วิดีโอ (ไม่บังคับ)';
export const VIDEO_RULE = 'ที่อยู่เต็มที่ขึ้นต้นด้วย https://';
export const POSITION = 'ลำดับในหัวข้อ';
const POSITION_ORDER = 'เลขน้อยอยู่ก่อน ถ้าซ้ำกันเรียงตามชื่อ';
export const positionRule = (others: string[]): string =>
  others.length === 0
    ? `ยังไม่มีบทเรียนอื่นในหัวข้อนี้ ${POSITION_ORDER}`
    : `บทเรียนอื่นในหัวข้อนี้: ${others.join(', ')} · ${POSITION_ORDER}`;
