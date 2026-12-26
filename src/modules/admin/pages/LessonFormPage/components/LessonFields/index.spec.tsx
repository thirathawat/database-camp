import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { LessonDocument } from 'modules/admin/types';

describe('<LessonFields />', async () => {
  const onChangeSpy = vi.fn();

  const { default: LessonFields } = await import('.');

  const content = {
    topicId: 'design',
    title: 'Keys',
    text: 'คีย์',
    videoUrl: '',
    position: 3,
    activities: [],
  };
  const topics = ['design', 'sql'].map((id) => ({
    id,
    revision: 1,
    isPublished: false,
    content: { title: id, summary: '', position: 1 },
  }));
  const lesson = (title: string, topicId: string, position: number) => ({
    id: title,
    revision: 1,
    isPublished: false,
    content: { ...content, title, topicId, position },
  });
  const renderFields = (otherLessons: LessonDocument[] = []) =>
    render(
      <LessonFields
        value={content}
        onChange={onChangeSpy}
        errorOf={(field) => `ผิดที่ ${field}`}
        topics={topics}
        otherLessons={otherLessons}
      />,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it.each(['title', 'topicId', 'text', 'videoUrl', 'position'])(
        'should show beside %s what is wrong with it',
        (field) => {
          renderFields();

          expect(screen.getByText(`ผิดที่ ${field}`)).toBeDefined();
          expect(document.getElementsByName(field)).toHaveLength(1);
        },
      );

      it('should tell the positions of the other lessons of the topic', () => {
        renderFields([
          lesson('Tables', 'design', 4),
          lesson('Needs', 'design', 1),
          lesson('Select', 'sql', 2),
        ]);

        expect(
          screen.getByText(
            'บทเรียนอื่นในหัวข้อนี้: 1 Needs, 4 Tables · เลขน้อยอยู่ก่อน ถ้าซ้ำกันเรียงตามชื่อ',
          ),
        ).toBeDefined();
      });

      it('should say when it is the only one of the topic', () => {
        renderFields();

        expect(screen.getByText(/ยังไม่มีบทเรียนอื่นในหัวข้อนี้/)).toBeDefined();
      });
    });

    describe('event', () => {
      it.each([
        ['ชื่อบทเรียน', 'Tables', { title: 'Tables' }],
        ['หัวข้อ', 'sql', { topicId: 'sql' }],
        ['เนื้อหา', 'ตาราง', { text: 'ตาราง' }],
        [
          'ลิงก์วิดีโอ (ไม่บังคับ)',
          'https://example.org',
          { videoUrl: 'https://example.org' },
        ],
        ['ลำดับในหัวข้อ', '7', { position: 7 }],
      ])('should change only %s', (label, value, change) => {
        renderFields();

        fireEvent.change(screen.getByLabelText(label), { target: { value } });

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...content,
          ...change,
        });
      });
    });
  });
});
