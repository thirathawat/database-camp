import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

describe('<TopicSelect />', async () => {
  const onChangeSpy = vi.fn();

  const { default: TopicSelect } = await import('.');

  const topics = [
    ['keys', 'Keys', 2],
    ['design', 'Design', 1],
  ].map(([id, title, position]) => ({
    id: String(id),
    revision: 1,
    isPublished: false,
    content: { title: String(title), summary: '', position: Number(position) },
  }));
  const renderSelect = (value: string) =>
    render(
      <TopicSelect
        name="topicId"
        topics={topics}
        value={value}
        onChange={onChangeSpy}
      />,
    );
  const list = () =>
    screen.getByRole<HTMLSelectElement>('combobox', { name: 'หัวข้อ' });
  const options = () =>
    screen.getAllByRole('option').map((option) => option.textContent);

  describe('normal behavior', () => {
    describe('display', () => {
      it('should offer the topics in the order of learners', () => {
        renderSelect('keys');

        expect(options()).toEqual(['Design', 'Keys']);
        expect(list().value).toBe('keys');
      });
    });

    describe('event', () => {
      it('should report the topic that is chosen', async () => {
        renderSelect('keys');

        await userEvent.selectOptions(list(), 'Design');

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith('design');
      });
    });
  });

  describe.each([
    ['nothing is chosen', ''],
    ['the topic is gone', 'gone'],
  ])('%s', (_case, value) => {
    describe('display', () => {
      it('should ask for one and choose none', () => {
        renderSelect(value);

        expect(options()).toEqual(['เลือกหัวข้อ', 'Design', 'Keys']);
        expect(list().value).toBe('');
      });
    });
  });
});
