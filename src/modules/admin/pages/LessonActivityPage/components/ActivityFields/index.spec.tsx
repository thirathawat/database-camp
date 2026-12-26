import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

describe('<ActivityFields />', async () => {
  const onChangeSpy = vi.fn();

  const { default: ActivityFields } = await import('.');

  const activity = {
    id: 'choice',
    title: 'Choice',
    story: 'A hotel',
    prompt: 'What fits?',
    points: 10,
    exercise: null,
    hints: [],
  };
  const renderFields = () =>
    render(
      <ActivityFields
        path="activities[2]"
        value={activity}
        onChange={onChangeSpy}
        errorOf={(path) => `ผิดที่ ${path}`}
      />,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it.each(['title', 'story', 'prompt', 'points'])(
        'should name the field of %s by its path and show its problem',
        (field) => {
          renderFields();

          const path = `activities[2].${field}`;
          expect(document.getElementsByName(path)).toHaveLength(1);
          expect(screen.getByText(`ผิดที่ ${path}`)).toBeDefined();
        },
      );
    });

    describe('event', () => {
      it.each([
        ['ชื่อกิจกรรม', 'New', { title: 'New' }],
        ['เรื่องราว (ไม่บังคับ)', 'New', { story: 'New' }],
        ['คำถามหรือคำสั่ง', 'New', { prompt: 'New' }],
        ['แต้ม', '25', { points: 25 }],
      ])('should report a change of "%s"', (name, text, change) => {
        renderFields();

        fireEvent.change(screen.getByRole('textbox', { name }), {
          target: { value: text },
        });

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith({
          ...activity,
          ...change,
        });
      });
    });
  });
});
