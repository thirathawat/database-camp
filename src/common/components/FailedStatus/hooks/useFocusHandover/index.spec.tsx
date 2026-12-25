import { render, screen } from '@testing-library/react';
import { StrictMode, useRef, type ReactNode } from 'react';
import { describe, expect, it, onTestFinished, vi } from 'vitest';

describe('useFocusHandover()', async () => {
  const { default: useFocusHandover } = await import('.');

  function Failure({ isFocused }: { isFocused?: boolean }) {
    const ref = useRef<HTMLDivElement>(null);
    useFocusHandover(ref);
    return (
      <div ref={ref}>
        <button type="button" autoFocus={isFocused}>
          ลองอีกครั้ง
        </button>
      </div>
    );
  }

  /** A part with a root of its own, on a page with a title. */
  const page = (part: ReactNode, title: ReactNode = <h1>บท</h1>) => (
    <main>
      {title}
      <section data-testid="part">{part}</section>
    </main>
  );

  const renderPage = (content: ReactNode) => {
    const view = render(content, { wrapper: StrictMode });
    return view.rerender;
  };

  const retry = () => screen.getByRole('button', { name: 'ลองอีกครั้ง' });
  const part = () => screen.getByTestId('part');
  const title = () => screen.getByRole('heading', { level: 1 });
  // The focus is handed over just after the change of the page.
  const settle = () => new Promise((resolve) => setTimeout(resolve));

  describe('it goes away with the focus inside', () => {
    it('should hand the focus to its part without scrolling', async () => {
      const show = renderPage(page(<Failure />));
      retry().focus();
      const focusSpy = vi.spyOn(HTMLElement.prototype, 'focus');

      show(page(<p>เนื้อหา</p>));
      await settle();

      expect(document.activeElement).toBe(part());
      expect(part().getAttribute('tabindex')).toBe('-1');
      expect(focusSpy).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
    });

    it('should hand it to the title when the part holds the title', async () => {
      const whole = (content: ReactNode) => (
        <main>
          <div>
            <h1>บท</h1>
            {content}
          </div>
        </main>
      );
      const show = renderPage(whole(<Failure />));
      retry().focus();

      show(whole(<p>เนื้อหา</p>));
      await settle();

      expect(document.activeElement).toBe(title());
    });

    it('should hand it to the title when the part goes away too', async () => {
      const show = renderPage(page(<Failure />));
      retry().focus();

      show(
        <main>
          <h1>บท</h1>
        </main>,
      );
      await settle();

      expect(document.activeElement).toBe(title());
    });

    it('should leave it when there is neither part nor title', async () => {
      const show = renderPage(page(<Failure />, null));
      retry().focus();

      show(<main />);
      await settle();

      expect(document.activeElement).toBe(document.body);
    });
  });

  describe('each of two goes away', () => {
    const both = (first: ReactNode, second: ReactNode) => (
      <main>
        <h1>บท</h1>
        <section data-testid="first">{first}</section>
        <section data-testid="second">{second}</section>
      </main>
    );
    const retryAt = (index: number) =>
      screen.getAllByRole('button')[index] as HTMLElement;

    it.each([
      ['first', 0, both(<p>ก</p>, <Failure />)],
      ['second', 1, both(<Failure />, <p>ข</p>)],
    ])(
      'should follow the one with the focus, the %s',
      async (name, index, after) => {
        const show = renderPage(both(<Failure />, <Failure />));
        retryAt(index).focus();

        show(after);
        await settle();

        expect(document.activeElement).toBe(screen.getByTestId(name));
      },
    );

    it('should keep the focus on the one that stays', async () => {
      const show = renderPage(both(<Failure />, <Failure />));
      retryAt(1).focus();

      show(both(<p>ก</p>, <Failure />));
      await settle();

      expect(document.activeElement).toBe(retryAt(0));
    });
  });

  describe('focus is not inside', () => {
    it('should leave the focus where it is', async () => {
      const show = renderPage(
        <>
          <a href="#menu">เมนู</a>
          {page(<Failure />)}
        </>,
      );
      screen.getByRole('link').focus();

      show(
        <>
          <a href="#menu">เมนู</a>
          {page(null)}
        </>,
      );
      await settle();

      expect(document.activeElement).toBe(screen.getByRole('link'));
    });

    it('should leave the page without focus when nothing had it', async () => {
      const show = renderPage(page(<Failure />));

      show(page(<p>เนื้อหา</p>));
      await settle();

      expect(document.activeElement).toBe(document.body);
    });
  });

  describe('something else takes the focus as it goes away', () => {
    it('should leave it there', async () => {
      const show = renderPage(page(<Failure />));
      retry().focus();

      show(
        page(
          <button type="button" autoFocus>
            ต่อไป
          </button>,
        ),
      );
      await settle();

      expect(document.activeElement).toBe(screen.getByRole('button'));
    });
  });

  describe('it goes away for another page', () => {
    it('should leave the focus when the address has changed', async () => {
      const show = renderPage(page(<Failure />));
      retry().focus();
      onTestFinished(() => window.history.replaceState(null, '', '/'));
      window.history.pushState(null, '', '/next');

      show(page(<p>เนื้อหา</p>));
      await settle();

      expect(document.activeElement).toBe(document.body);
    });
  });

  describe('the address changes while it stays', () => {
    it('should hand the focus to its part when it goes away later', async () => {
      const show = renderPage(page(<Failure />));
      retry().focus();
      onTestFinished(() => window.history.replaceState(null, '', '/'));
      window.history.pushState(null, '', '/next');
      show(page(<Failure />));

      show(page(<p>เนื้อหา</p>));
      await settle();

      expect(document.activeElement).toBe(part());
    });
  });

  describe('effects are run again while it stays', () => {
    it('should keep the focus inside', async () => {
      renderPage(page(<Failure isFocused />));
      await settle();

      expect(document.activeElement).toBe(retry());
    });
  });
});
