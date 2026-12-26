import { describe, expect, it } from 'vitest';

const topic = { title: 'Design', summary: '', position: 1 };

describe('findTopicMistakes()', async () => {
  const { default: findTopicMistakes } = await import('.');

  it('should find nothing in a topic with a title and a position', () => {
    expect(findTopicMistakes(topic)).toEqual({});
  });

  it.each(['', '  '])('should ask for a title instead of "%s"', (title) => {
    expect(findTopicMistakes({ ...topic, title })).toEqual({
      title: 'กรอกชื่อหัวข้อ',
    });
  });

  it('should ask for a position that is a whole number', () => {
    expect(findTopicMistakes({ ...topic, position: NaN })).toEqual({
      position: 'กรอกลำดับเป็นจำนวนเต็ม เช่น 3',
    });
  });
});
