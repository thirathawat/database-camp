import { AnswerStatus } from 'modules/exercise/constants';

export const STATUS_LABEL_MAPPER: Record<AnswerStatus, string> = {
  [AnswerStatus.Unanswered]: 'ยังไม่ได้ตอบ',
  [AnswerStatus.Partial]: 'ตอบไม่ครบ',
  [AnswerStatus.Unfit]: 'ต้องแก้ไข',
  [AnswerStatus.Complete]: 'ตอบครบ',
};
