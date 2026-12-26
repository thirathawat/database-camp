import { describe, expect, it } from 'vitest';
import { UnsendableCode } from 'modules/admin/constants';
import { ContentProblemCode } from 'modules/api/constants';

describe('describeProblem()', async () => {
  const { default: describeProblem } = await import('.');

  it.each([
    ['title', ContentProblemCode.Missing, '', 'กรอกชื่อ'],
    ['text', ContentProblemCode.Missing, '', 'กรอกเนื้อหา'],
    ['topicId', ContentProblemCode.Missing, '', 'เลือกหัวข้อ'],
    [
      'topicId',
      ContentProblemCode.Unknown,
      '',
      'เลือกหัวข้อใหม่ เพราะที่เลือกไว้ไม่มีแล้ว',
    ],
    ['videoUrl', ContentProblemCode.BadLink, '', 'กรอกที่อยู่เต็มที่ขึ้นต้นด้วย https://'],
    [
      'position',
      UnsendableCode.NotWholeNumber,
      '',
      'กรอกลำดับเป็นจำนวนเต็ม เช่น 3',
    ],
    ['activities', ContentProblemCode.TooFew, '', 'เพิ่มอย่างน้อยหนึ่งกิจกรรม'],
    [
      'activities[1].prompt',
      ContentProblemCode.Missing,
      'กิจกรรมที่ 2',
      'กรอกคำถามหรือคำสั่ง',
    ],
    [
      'activities[0].hints[2].text',
      ContentProblemCode.Missing,
      'กิจกรรมที่ 1 คำใบ้ที่ 3',
      'กรอกข้อความ',
    ],
    [
      'activities[0].points',
      ContentProblemCode.TooSmall,
      'กิจกรรมที่ 1',
      'กรอกแต้มเป็นจำนวนเต็มที่มากกว่า 0',
    ],
    [
      'activities[0].points',
      UnsendableCode.NotWholeNumber,
      'กิจกรรมที่ 1',
      'กรอกแต้มเป็นจำนวนเต็มที่มากกว่า 0',
    ],
    [
      'activities[0].exercise',
      ContentProblemCode.Missing,
      'กิจกรรมที่ 1',
      'เลือกชนิดของแบบฝึกหัด',
    ],
    [
      'activities[0].hints[0].cost',
      ContentProblemCode.TooSmall,
      'กิจกรรมที่ 1 คำใบ้ที่ 1',
      'กรอกแต้มเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป',
    ],
    [
      'activities[0].hints[0].cost',
      UnsendableCode.NotWholeNumber,
      'กิจกรรมที่ 1 คำใบ้ที่ 1',
      'กรอกแต้มเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป',
    ],
    [
      'activities[0].story',
      ContentProblemCode.Unrecognized,
      'กิจกรรมที่ 1',
      'ระบบไม่รับข้อมูลส่วนนี้ ตรวจอีกครั้ง',
    ],
  ])('should say what to do about %s %s', (path, code, place, message) => {
    expect(describeProblem({ path, code })).toEqual({ place, message });
  });
});
