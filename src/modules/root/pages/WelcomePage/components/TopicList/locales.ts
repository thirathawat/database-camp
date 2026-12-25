export const WHAT_YOU_LEARN = 'สิ่งที่จะได้เรียน';

/**
 * The titles and summaries of `content/topics`, in the order of their
 * `position`. They are written here so that the page needs no request; change
 * both together, which the spec checks.
 */
export const TOPICS = [
  {
    title: 'Relational Database',
    summary: 'รู้จักฐานข้อมูลแบบตาราง ส่วนประกอบของตาราง และคีย์ที่ใช้ชี้แถวและเชื่อมตาราง',
  },
  {
    title: 'ER Model',
    summary: 'วาดภาพข้อมูลด้วย Entity, Attribute และความสัมพันธ์ ก่อนลงมือสร้างตารางจริง',
  },
  {
    title: 'การออกแบบฐานข้อมูล',
    summary: 'เปลี่ยนความต้องการของระบบให้เป็นตาราง คีย์ และความสัมพันธ์ที่ใช้งานได้จริง',
  },
  {
    title: 'Data Dictionary',
    summary: 'จดความหมายของ Entity, ความสัมพันธ์ และคอลัมน์ ให้ทุกคนเข้าใจข้อมูลตรงกัน',
  },
  {
    title: 'ข้อมูลซ้ำซ้อนและ Anomaly',
    summary: 'ดูว่าการเก็บเรื่องเดียวกันซ้ำหลายที่ทำให้เพิ่ม แก้ และลบข้อมูลผิดพลาดได้อย่างไร',
  },
  {
    title: 'Functional Dependency',
    summary: 'หาว่าคอลัมน์ใดกำหนดค่าของคอลัมน์ใด ซึ่งเป็นพื้นฐานของการจัดตาราง',
  },
  {
    title: 'Normalization',
    summary: 'แยกตารางทีละขั้นตั้งแต่ 1NF ถึง BCNF เพื่อลดข้อมูลซ้ำซ้อนและ Anomaly',
  },
];
