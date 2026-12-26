import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<ContentRows />', async () => {
  const { default: ContentRows } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should say what the list holds', () => {
        render(
          <ContentRows label="บทเรียน">
            <li>Keys</li>
          </ContentRows>,
        );

        expect(
          within(screen.getByRole('list', { name: 'บทเรียน' })).getByText(
            'Keys',
          ),
        ).toBeDefined();
      });
    });
  });
});
