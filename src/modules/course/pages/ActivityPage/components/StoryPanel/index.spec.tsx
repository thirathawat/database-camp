import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<StoryPanel />', async () => {
  const { default: StoryPanel } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the story in a region that takes the focus', () => {
        render(<StoryPanel story="โรงแรม**ริมทะเล**" />);

        const region = screen.getByRole('region', { name: 'เรื่องราว' });
        expect(region.tabIndex).toBe(0);
        expect(screen.getByText('ริมทะเล').tagName).toBe('STRONG');
      });
    });
  });
});
