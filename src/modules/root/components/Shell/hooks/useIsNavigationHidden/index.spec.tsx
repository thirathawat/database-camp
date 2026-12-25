import { render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';

describe('useIsNavigationHidden()', async () => {
  const { default: useIsNavigationHidden } = await import('.');

  function Frame({ isAnswering }: { isAnswering: boolean }) {
    const [main, setMain] = useState<HTMLElement | null>(null);
    const isHidden = useIsNavigationHidden(main);
    return (
      <>
        <output>{String(isHidden)}</output>
        <main ref={setMain}>
          <div data-hides-navigation={isAnswering || undefined} />
        </main>
      </>
    );
  }

  const answer = () => screen.getByRole('status').textContent;

  describe('normal behavior', () => {
    it('should follow what the page in main asks for', async () => {
      const { rerender } = render(<Frame isAnswering={false} />);
      expect(answer()).toBe('false');

      rerender(<Frame isAnswering />);
      await waitFor(() => expect(answer()).toBe('true'));

      rerender(<Frame isAnswering={false} />);
      await waitFor(() => expect(answer()).toBe('false'));
    });

    it('should see a page that asks from the start', async () => {
      render(<Frame isAnswering />);

      await waitFor(() => expect(answer()).toBe('true'));
    });
  });
});
