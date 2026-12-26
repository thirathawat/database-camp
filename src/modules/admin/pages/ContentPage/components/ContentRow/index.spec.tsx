import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

describe('<ContentRow />', async () => {
  const { default: ContentRow } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should be one link with everything about the document', () => {
        render(
          <ContentRow to="/admin/lessons/keys" name="2. Keys" isPublished />,
          { wrapper: MemoryRouter },
        );

        const link = screen.getByRole('link');
        expect(link.getAttribute('href')).toBe('/admin/lessons/keys');
        expect(link.textContent).toBe('2. Keys เผยแพร่แล้ว');
      });
    });
  });
});
