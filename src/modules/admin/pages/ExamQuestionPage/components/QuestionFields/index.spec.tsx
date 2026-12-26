import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { TopicDocument } from 'modules/admin/types';

describe('<QuestionFields />', async () => {
  const onChangeSpy = vi.fn();

  const { default: QuestionFields } = await import('.');

  const question = {
    id: 'entity',
    topicId: '',
    story: 'A hotel',
    prompt: 'What fits?',
    exercise: null,
  };
  const topics = [
    {
      id: 'design',
      revision: 1,
      isPublished: false,
      content: { title: 'Design', summary: '', position: 1 },
    },
  ];
  const renderFields = (choices?: TopicDocument[]) =>
    render(
      <QuestionFields
        path="questions[2]"
        value={question}
        topics={choices}
        onChange={onChangeSpy}
        errorOf={(path) => `ผิดที่ ${path}`}
      />,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it.each(['topicId', 'story', 'prompt'])(
        'should name the field of %s by its path and show its problem',
        (field) => {
          renderFields(topics);

          const path = `questions[2].${field}`;
          expect(document.getElementsByName(path)).toHaveLength(1);
          expect(screen.getByText(`ผิดที่ ${path}`)).toBeDefined();
        },
      );
    });

    describe('event', () => {
      it.each([
        ['หัวข้อ', 'design', { topicId: 'design' }],
        ['เรื่องราว (ไม่บังคับ)', 'New', { story: 'New' }],
        ['คำถามหรือคำสั่ง', 'New', { prompt: 'New' }],
      ])('should report a change of "%s"', (label, value, change) => {
        renderFields(topics);

        fireEvent.change(screen.getByLabelText(label), { target: { value } });

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...question,
          ...change,
        });
      });
    });
  });

  describe('questions have no topic', () => {
    describe('display', () => {
      it('should not ask for one', () => {
        renderFields();

        expect(screen.queryByRole('combobox')).toBeNull();
      });
    });
  });
});
