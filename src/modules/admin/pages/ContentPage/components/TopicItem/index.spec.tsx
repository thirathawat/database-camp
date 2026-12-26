import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<TopicItem />', async () => {
  const { default: TopicItem } = await import('.');

  const topic = (summary: string) => ({
    id: 'design',
    revision: 1,
    isPublished: false,
    content: { title: 'Design', summary, position: 1 },
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the title and the summary', () => {
        render(<TopicItem topic={topic('From needs')} />);

        expect(screen.getByRole('heading', { name: 'Design' })).toBeDefined();
        expect(screen.getByRole('paragraph').textContent).toBe('From needs');
      });
    });
  });

  describe('topic has no summary', () => {
    describe('display', () => {
      it('should leave no room for it', () => {
        render(<TopicItem topic={topic('')} />);

        expect(screen.queryByRole('paragraph')).toBeNull();
      });
    });
  });
});
