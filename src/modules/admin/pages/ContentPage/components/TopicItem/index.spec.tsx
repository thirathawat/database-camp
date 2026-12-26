import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

describe('<TopicItem />', async () => {
  const { default: TopicItem } = await import('.');

  const topic = (summary: string) => ({
    id: 'design',
    revision: 1,
    isPublished: false,
    content: { title: 'Design', summary, position: 1 },
  });

  const renderItem = (summary: string) =>
    render(<TopicItem topic={topic(summary)} />, { wrapper: MemoryRouter });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the title and the summary', () => {
        renderItem('From needs');

        expect(screen.getByRole('heading', { name: 'Design' })).toBeDefined();
        expect(screen.getByRole('paragraph').textContent).toBe('From needs');
      });

      it('should lead to where the topic is edited', () => {
        renderItem('');

        expect(
          screen
            .getByRole('link', { name: 'แก้ไขหัวข้อ Design' })
            .getAttribute('href'),
        ).toBe('/admin/topics/design');
      });
    });
  });

  describe('topic has no summary', () => {
    describe('display', () => {
      it('should leave no room for it', () => {
        renderItem('');

        expect(screen.queryByRole('paragraph')).toBeNull();
      });
    });
  });
});
