export const TITLE = 'การเผยแพร่';
export const draft = (name: string): string => `${name}นี้เป็นแบบร่าง ผู้เรียนยังไม่เห็น`;
export const live = (name: string): string =>
  `${name}นี้เผยแพร่อยู่ ผู้เรียนเห็นสิ่งที่แก้ทันทีที่บันทึก`;
export const SAVE_FIRST = 'บันทึกสิ่งที่แก้ไว้ก่อน แล้วจึงเผยแพร่ได้';
export const publish = (name: string): string => `เผยแพร่${name}`;
export const PUBLISHING = 'กำลังเผยแพร่';
export const published = (name: string): string =>
  `เผยแพร่${name}แล้ว ผู้เรียนเห็นแล้ว`;
export const PUBLISH_UNCONFIRMED = 'ยืนยันไม่ได้ว่าเผยแพร่แล้วหรือยัง กดเผยแพร่อีกครั้งได้';
export const withdraw = (name: string): string => `เลิกเผยแพร่${name}`;
export const WITHDRAWING = 'กำลังเลิกเผยแพร่';
export const withdrawn = (name: string): string =>
  `เลิกเผยแพร่${name}แล้ว ผู้เรียนไม่เห็นแล้ว`;
export const WITHDRAW_UNCONFIRMED =
  'ยืนยันไม่ได้ว่าเลิกเผยแพร่แล้วหรือยัง กดเลิกเผยแพร่อีกครั้งได้';
export const question = (name: string, documentTitle: string): string =>
  `เลิกเผยแพร่${name} “${documentTitle}” ไหม`;
export const effect = (name: string): string =>
  `ผู้เรียนจะไม่เห็น${name}นี้ทันที คุณเผยแพร่อีกครั้งได้`;
export const KEEP = 'เผยแพร่ต่อ';
