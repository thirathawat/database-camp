import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

describe('<BackLink />', async () => {
  const { default: BackLink } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should lead to the page above, with an arrow only to look at', () => {
        render(<BackLink to="/admin">จัดการเนื้อหา</BackLink>, {
          wrapper: MemoryRouter,
        });

        const link = screen.getByRole('link', { name: 'จัดการเนื้อหา' });
        expect(link.getAttribute('href')).toBe('/admin');
        expect(link.querySelector('svg')?.getAttribute('aria-hidden')).toBe(
          'true',
        );
      });
    });
  });
});
