import { render, screen, waitFor } from '@testing-library/react';
import { StrictMode, useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('usePageHeading()', async () => {
  const { default: usePageHeading } = await import('.');

  function Frame({ pathname, title }: { pathname: string; title?: string }) {
    const [main, setMain] = useState<HTMLElement | null>(null);
    usePageHeading({ main, pathname });
    return (
      <>
        <a href="#elsewhere">เมนู</a>
        <main ref={setMain}>
          {title && <h1>{title}</h1>}
          <input aria-label="ชื่อ" />
        </main>
      </>
    );
  }

  const renderFrame = (title?: string) =>
    render(<Frame pathname="/course" title={title} />, { wrapper: StrictMode });

  const heading = (name: string) => screen.getByRole('heading', { name });

  beforeEach(() => {
    document.title = '';
  });

  describe('first page', () => {
    it('should name the document after the title and leave the focus', () => {
      renderFrame('คอร์สเรียน');

      expect(document.title).toBe('คอร์สเรียน | Database Camp');
      expect(document.activeElement).toBe(document.body);
    });

    it('should name the document after the site without a title', () => {
      renderFrame();

      expect(document.title).toBe('Database Camp');
    });
  });

  describe('page changes', () => {
    it('should move the focus to the title of the new page', async () => {
      const { rerender } = renderFrame('คอร์สเรียน');
      screen.getByRole('link').focus();

      rerender(<Frame pathname="/leaderboard" title="อันดับ" />);

      await waitFor(() => expect(document.activeElement).toBe(heading('อันดับ')));
      expect(heading('อันดับ').getAttribute('tabindex')).toBe('-1');
      expect(document.title).toBe('อันดับ | Database Camp');
    });

    it('should wait for a title that comes later', async () => {
      const { rerender } = renderFrame('คอร์สเรียน');

      rerender(<Frame pathname="/learners/learner-1" />);
      expect(document.title).toBe('Database Camp');
      rerender(<Frame pathname="/learners/learner-1" title="Mint" />);

      await waitFor(() => expect(document.activeElement).toBe(heading('Mint')));
      expect(document.title).toBe('Mint | Database Camp');
    });

    it('should leave the focus that moved while the title was not there', async () => {
      const { rerender } = renderFrame('คอร์สเรียน');
      rerender(<Frame pathname="/learners/learner-1" />);
      screen.getByRole('textbox').focus();

      rerender(<Frame pathname="/learners/learner-1" title="Mint" />);

      await waitFor(() => expect(document.title).toBe('Mint | Database Camp'));
      expect(document.activeElement).toBe(screen.getByRole('textbox'));
    });
  });

  describe('title changes on the same page', () => {
    it('should rename the document and leave the focus', async () => {
      const { rerender } = renderFrame('Mint');

      rerender(<Frame pathname="/course" title="Mint J" />);

      await waitFor(() =>
        expect(document.title).toBe('Mint J | Database Camp'),
      );
      expect(document.activeElement).toBe(document.body);
    });
  });

  describe('frame is unmounted', () => {
    it('should stop listening for focus', () => {
      const removeSpy = vi.spyOn(document, 'removeEventListener');
      const { unmount } = renderFrame('คอร์สเรียน');
      removeSpy.mockClear();

      unmount();

      expect(removeSpy).toHaveBeenCalledWith('focusin', expect.any(Function));
    });
  });
});
