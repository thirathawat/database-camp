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
      'activities[0].exercise.diagramActivityId',
      ContentProblemCode.Missing,
      'กิจกรรมที่ 1',
      'ระบบไม่รับข้อมูลส่วนนี้ ตรวจอีกครั้ง',
    ],
    [
      'activities[0].exercise.options[1].id',
      ContentProblemCode.Repeated,
      'กิจกรรมที่ 1 ตัวเลือกที่ 2',
      'ระบบไม่รับข้อมูลส่วนนี้ ตรวจอีกครั้ง',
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
      'activities[0].exercise.options',
      ContentProblemCode.TooFew,
      'กิจกรรมที่ 1',
      'เพิ่มตัวเลือกให้มีอย่างน้อย 2 ข้อ',
    ],
    [
      'activities[0].exercise.options',
      ContentProblemCode.NoSolution,
      'กิจกรรมที่ 1',
      'ทำเครื่องหมาย “คำตอบที่ถูก” อย่างน้อยหนึ่งข้อ',
    ],
    [
      'activities[0].exercise.options[1].text',
      ContentProblemCode.Missing,
      'กิจกรรมที่ 1 ตัวเลือกที่ 2',
      'กรอกข้อความ',
    ],
    [
      'activities[0].exercise.options[1].text',
      ContentProblemCode.Repeated,
      'กิจกรรมที่ 1 ตัวเลือกที่ 2',
      'เปลี่ยนข้อความ เพราะซ้ำกับที่มีอยู่แล้ว',
    ],
    [
      'activities[0].exercise.options[1].text',
      ContentProblemCode.Padded,
      'กิจกรรมที่ 1 ตัวเลือกที่ 2',
      'ลบเว้นวรรคที่ต้นหรือท้ายข้อความ',
    ],
    [
      'activities[0].exercise.pairs',
      ContentProblemCode.TooFew,
      'กิจกรรมที่ 1',
      'เพิ่มอย่างน้อยหนึ่งคู่',
    ],
    [
      'activities[0].exercise.pairs[0].left',
      ContentProblemCode.Missing,
      'กิจกรรมที่ 1 คู่ที่ 1',
      'กรอกข้อความ',
    ],
    [
      'activities[0].exercise.pairs[0].right',
      ContentProblemCode.Missing,
      'กิจกรรมที่ 1 คู่ที่ 1',
      'กรอกคำที่คู่กัน',
    ],
    [
      'activities[0].exercise.decoys',
      ContentProblemCode.TooFew,
      'กิจกรรมที่ 1',
      'เพิ่มตัวหลอก เพราะผู้เรียนมีคำให้เลือกแค่คำเดียว',
    ],
    [
      'activities[0].exercise.decoys[0]',
      ContentProblemCode.Repeated,
      'กิจกรรมที่ 1 ตัวหลอกที่ 1',
      'เปลี่ยนข้อความ เพราะซ้ำกับที่มีอยู่แล้ว',
    ],
    [
      'activities[0].exercise.blanks',
      ContentProblemCode.TooFew,
      'กิจกรรมที่ 1',
      'เพิ่มอย่างน้อยหนึ่งช่องว่าง',
    ],
    [
      'activities[0].exercise.blanks[0].before',
      ContentProblemCode.Missing,
      'กิจกรรมที่ 1 ช่องว่างที่ 1',
      'กรอกข้อความก่อนหรือหลังช่องว่าง',
    ],
    [
      'activities[0].exercise.groups',
      ContentProblemCode.TooFew,
      'กิจกรรมที่ 1',
      'เพิ่มกลุ่มให้มีอย่างน้อย 2 กลุ่ม',
    ],
    [
      'activities[0].exercise.groups',
      ContentProblemCode.NoSolution,
      'กิจกรรมที่ 1',
      'เพิ่มรายการอย่างน้อยหนึ่งรายการ',
    ],
    [
      'activities[0].exercise.groups[0].items[2]',
      ContentProblemCode.Missing,
      'กิจกรรมที่ 1 กลุ่มที่ 1 รายการที่ 3',
      'กรอกข้อความ',
    ],
    [
      'activities[0].exercise.solution.tables[0].name',
      ContentProblemCode.Missing,
      'กิจกรรมที่ 1',
      'กรอกข้อความ',
    ],
    [
      'activities[0].exercise.dependencies[0].determinants[0].text',
      ContentProblemCode.Missing,
      'กิจกรรมที่ 1',
      'กรอกข้อความ',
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
