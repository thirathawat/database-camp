import { describe, expect, it } from 'vitest';
import { LocalProblemCode, RefusalCode } from 'modules/api/constants';

describe('explainProblem()', async () => {
  const { default: explainProblem } = await import('.');

  const explain = (code: RefusalCode | LocalProblemCode) =>
    explainProblem({ problem: { code }, unconfirmed: 'ยืนยันไม่ได้' });

  it('should say that the outcome is not known', () => {
    expect(explain(LocalProblemCode.NoReply)).toBe('ยืนยันไม่ได้');
  });

  it.each([
    [RefusalCode.AdminOnly, 'บัญชีนี้ไม่ได้เป็นผู้ดูแลแล้ว'],
    [RefusalCode.NotFound, 'เนื้อหานี้ถูกลบไปแล้ว สิ่งที่กรอกยังอยู่ในหน้านี้'],
    [
      RefusalCode.OtherExamPublished,
      'มีแบบทดสอบชนิดเดียวกันเผยแพร่อยู่แล้ว เลิกเผยแพร่ชุดนั้นก่อน แบบทดสอบท้ายหัวข้อเผยแพร่ได้หัวข้อละหนึ่งชุด',
    ],
    [
      RefusalCode.ExamWasPublished,
      'ลบไม่ได้ เพราะแบบทดสอบนี้เคยเผยแพร่แล้ว ผู้เรียนอาจมีผลสอบหรือเหรียญตราจากแบบทดสอบนี้ เก็บไว้เป็นแบบร่างได้',
    ],
    [
      RefusalCode.ActivityIdTaken,
      'กิจกรรมหนึ่งในบทเรียนนี้มีรหัสซ้ำกับกิจกรรมในบทเรียนอื่น บันทึกได้หลังจากลบกิจกรรมนั้นแล้วเพิ่มใหม่',
    ],
    [RefusalCode.TopicInUse, 'ลบหัวข้อนี้ไม่ได้ เพราะยังมีบทเรียนหรือแบบทดสอบที่ใช้หัวข้อนี้'],
    [
      RefusalCode.RevisionChanged,
      'เนื้อหานี้เปลี่ยนไปหลังจากคุณเปิด โหลดหน้านี้ใหม่เพื่อดูฉบับล่าสุดก่อน',
    ],
    [RefusalCode.BadRequest, 'ระบบไม่รับข้อมูลนี้ สิ่งที่กรอกยังอยู่ในหน้านี้'],
  ])('should explain %s', (code, message) => {
    expect(explain(code)).toBe(message);
  });
});
