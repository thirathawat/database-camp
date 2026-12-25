import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

describe('<ErrorPage />', async () => {
  const { default: ErrorPage } = await import('.');

  const renderAt = (address: string) =>
    render(<ErrorPage />, {
      wrapper: ({ children }) => (
        <MemoryRouter initialEntries={[address]}>{children}</MemoryRouter>
      ),
    });

  const reload = () => screen.getByRole('link', { name: 'โหลดหน้านี้อีกครั้ง' });

  /** Whether a press is left to the browser, which then loads the document. */
  const isLeftToTheBrowser = (link: HTMLElement) => {
    let isLeft = false;
    const record = (event: Event) => {
      isLeft = !event.defaultPrevented;
      // jsdom cannot load a document.
      event.preventDefault();
    };
    window.addEventListener('click', record, { once: true });
    fireEvent.click(link);
    return isLeft;
  };

  describe('normal behavior', () => {
    describe('display', () => {
      it('should say that the page broke and offer to load it again', () => {
        renderAt('/learners/learner-1?x=1');

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
          'หน้านี้เกิดข้อผิดพลาด',
        );
        expect(reload().getAttribute('href')).toBe('/learners/learner-1?x=1');
      });
    });

    describe('event', () => {
      it('should let the browser load the page again', () => {
        renderAt('/learners/learner-1');

        expect(isLeftToTheBrowser(reload())).toBe(true);
      });
    });
  });

  describe('the address has a hash', () => {
    describe('display', () => {
      // NOTE: A link that differs only in the hash scrolls and loads nothing.
      it('should link to the address without it', () => {
        renderAt('/learners/learner-1?x=1#main-content');

        expect(reload().getAttribute('href')).toBe('/learners/learner-1?x=1');
      });
    });
  });
});
