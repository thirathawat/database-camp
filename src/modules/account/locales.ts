import {
  MAX_NAME_CHARACTERS,
  MAX_PASSWORD_BYTES,
  MIN_PASSWORD_CHARACTERS,
  SIGN_IN_WINDOW_MINUTES,
} from './constants';

export const NAME = 'ชื่อ';
export const EMAIL = 'อีเมล';
export const PASSWORD = 'รหัสผ่าน';
export const REGISTER = 'สมัครสมาชิก';
export const SIGN_IN = 'เข้าสู่ระบบ';

export const NAME_RULE = `ไม่เกิน ${MAX_NAME_CHARACTERS} ตัวอักษร ผู้เรียนคนอื่นเห็นชื่อนี้`;
export const PASSWORD_RULE = `อย่างน้อย ${MIN_PASSWORD_CHARACTERS} ตัวอักษร และไม่เกิน ${MAX_PASSWORD_BYTES} ไบต์ (อักษรไทยตัวละ 3 ไบต์)`;
export const NO_PASSWORD_RESET = 'ถ้าลืมรหัสผ่าน จะตั้งใหม่ไม่ได้';

export const NAME_MISSING = 'กรอกชื่อ';
export const NAME_TOO_LONG = `ชื่อยาวเกิน ${MAX_NAME_CHARACTERS} ตัวอักษร`;
export const EMAIL_MISTAKEN = 'กรอกอีเมลให้ครบ เช่น name@example.com';
export const PASSWORD_TOO_SHORT = `รหัสผ่านต้องมีอย่างน้อย ${MIN_PASSWORD_CHARACTERS} ตัวอักษร`;
export const PASSWORD_TOO_LONG = `รหัสผ่านต้องไม่เกิน ${MAX_PASSWORD_BYTES} ไบต์`;

export const NO_REPLY = 'ไม่ได้รับคำตอบ คำขออาจส่งไม่ถึงระบบ';
export const UNCONFIRMED = 'ระบบขัดข้อง จึงยืนยันผลไม่ได้';

export const EMAIL_MISSING = 'กรอกอีเมล';
export const PASSWORD_MISSING = 'กรอกรหัสผ่าน';
export const NAME_REFUSED = 'ชื่อนี้ไม่ตรงตามกติกา';
export const EMAIL_REFUSED = 'อีเมลนี้ใช้ไม่ได้ ตรวจอีกครั้ง';
export const EMAIL_TAKEN = 'อีเมลนี้มีบัญชีแล้ว';
export const PASSWORD_REFUSED = 'รหัสผ่านนี้ไม่ตรงตามกติกา';
export const CREDENTIALS_WRONG = 'อีเมลหรือรหัสผ่านไม่ถูกต้อง';
export const TOO_MANY_SIGN_INS = `ลองเข้าสู่ระบบหลายครั้งเกินไป รอไม่เกิน ${SIGN_IN_WINDOW_MINUTES} นาที แล้วลองอีกครั้ง`;

export const points = (count: number) => `${count} แต้ม`;
