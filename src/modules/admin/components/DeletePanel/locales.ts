export const title = (name: string): string => `ลบ${name}นี้`;
export const remove = (name: string): string => `ลบ${name}`;
export const REMOVING = 'กำลังลบ';
export const question = (name: string, documentTitle: string): string =>
  `ลบ${name} “${documentTitle}” ไหม`;
export const FINAL = 'ลบแล้วกู้คืนไม่ได้';
export const confirm = (name: string): string => `ลบ${name}นี้ถาวร`;
export const KEEP = 'ไม่ลบ';
export const UNCONFIRMED = 'ยืนยันไม่ได้ว่าลบแล้วหรือยัง กดลบอีกครั้งได้';
export const OUTDATED = 'เนื้อหานี้เปลี่ยนไปหลังจากคุณเปิด โหลดหน้านี้ใหม่เพื่อดูฉบับล่าสุดก่อน';
