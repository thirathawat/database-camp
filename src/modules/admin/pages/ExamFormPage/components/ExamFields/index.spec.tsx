import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ExamContent } from 'modules/admin/types';
import { ExamKind } from 'modules/api/constants';

describe('<ExamFields />', async () => {
  const onChangeSpy = vi.fn();

  const { default: ExamFields } = await import('.');

  const content: ExamContent = {
    kind: ExamKind.Topic,
    topicId: 'design',
    title: 'Design exam',
    instruction: 'Answer all',
    badge: { name: 'Designer', color: 'gold' },
    questions: [],
  };
  const topics = ['design', 'sql'].map((id) => ({
    id,
    revision: 1,
    isPublished: false,
    content: { title: `Topic ${id}`, summary: '', position: 1 },
  }));
  const renderFields = (
    changes: Partial<ExamContent> = {},
    isTopicLocked = false,
  ) =>
    render(
      <ExamFields
        value={{ ...content, ...changes }}
        onChange={onChangeSpy}
        errorOf={(path) => `ผิดที่ ${path}`}
        topics={topics}
        isTopicLocked={isTopicLocked}
      />,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it.each(['title', 'topicId', 'instruction', 'badge.name'])(
        'should show beside %s what is wrong with it',
        (field) => {
          renderFields();

          expect(screen.getByText(`ผิดที่ ${field}`)).toBeDefined();
          expect(document.getElementsByName(field)).toHaveLength(1);
        },
      );

      it('should say of which kind it is', () => {
        renderFields();

        expect(screen.getByRole('definition').textContent).toBe(
          'แบบทดสอบท้ายหัวข้อ',
        );
      });
    });

    describe('event', () => {
      it.each([
        ['ชื่อแบบทดสอบ', 'New', { title: 'New' }],
        ['หัวข้อ', 'sql', { topicId: 'sql' }],
        ['คำชี้แจง', 'New', { instruction: 'New' }],
        ['ชื่อเหรียญตรา', 'New', { badge: { name: 'New', color: 'gold' } }],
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

  describe('topic can no longer change', () => {
    describe('display', () => {
      it('should say which it is and why', () => {
        renderFields({}, true);

        expect(screen.queryByRole('combobox')).toBeNull();
        expect(screen.getByText('Topic design')).toBeDefined();
        expect(
          screen.getByText('เปลี่ยนหัวข้อไม่ได้ เพราะแบบทดสอบนี้เคยเผยแพร่แล้ว'),
        ).toBeDefined();
      });

      it('should ask for another when that topic is gone', () => {
        renderFields({ topicId: 'gone' }, true);

        expect(screen.getByRole('combobox', { name: 'หัวข้อ' })).toBeDefined();
      });
    });
  });

  describe.each([
    [ExamKind.Placement, ['title', 'instruction']],
    [ExamKind.Topic, ['title', 'topicId', 'badge.name', 'instruction']],
    [ExamKind.Final, ['title', 'badge.name', 'instruction']],
  ])('it is a %s exam', (kind, names) => {
    describe('display', () => {
      it('should ask only for what it has, and for the badge before the instruction', () => {
        renderFields({ kind });

        expect(
          [...document.querySelectorAll('input, textarea, select')].map(
            (field) => field.getAttribute('name'),
          ),
        ).toEqual(names);
      });
    });
  });

  describe('kind is not known', () => {
    describe('display', () => {
      it('should show it as it is', () => {
        renderFields({ kind: 'QUIZ' });

        expect(screen.getByRole('definition').textContent).toBe('QUIZ');
      });
    });
  });
});
