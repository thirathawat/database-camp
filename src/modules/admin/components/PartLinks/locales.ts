export const UP = 'ขึ้น';
export const DOWN = 'ลง';
export const moveUp = (name: string): string => `เลื่อน${name} ${UP}`;
export const moveDown = (name: string): string => `เลื่อน${name} ${DOWN}`;
export const moved = (title: string, number: number): string =>
  `ย้าย “${title}” ไปลำดับที่ ${number} แล้ว`;
