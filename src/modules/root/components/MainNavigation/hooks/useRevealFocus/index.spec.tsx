import { fireEvent, render, screen } from '@testing-library/react';
import { useRef, type CSSProperties, type RefObject } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('useRevealFocus()', async () => {
  const revealSpy = vi.fn();

  const { default: useRevealFocus } = await import('.');

  interface SiteProps {
    position?: CSSProperties['position'];
    isWatching?: boolean;
    hasNavigation?: boolean;
  }

  function Watcher({
    navigationRef,
  }: {
    navigationRef: RefObject<HTMLElement | null>;
  }) {
    useRevealFocus(navigationRef);
    return null;
  }

  // The navigation starts at 700; `data-bottom` is where an element ends.
  function Site({
    position = 'fixed',
    isWatching = true,
    hasNavigation = true,
  }: SiteProps) {
    const navigationRef = useRef<HTMLElement>(null);
    return (
      <>
        <a href="/course" data-bottom="800">
          โลโก้
        </a>
        <main tabIndex={-1} data-bottom="1600">
          <button type="button" data-bottom="800">
            เปิดคำใบ้
          </button>
          <button type="button" data-bottom="700">
            ส่งคำตอบ
          </button>
          <label data-testid="choice" data-bottom="800">
            <input type="radio" data-bottom="690" />
            ตาราง
          </label>
          <input type="text" aria-label="ชื่อ" data-bottom="800" />
          <button type="button" data-top="720" data-bottom="770">
            ดูเรื่องราว
          </button>
          <button type="button" data-top="900" data-bottom="950">
            ถัดไป
          </button>
          <div data-testid="part" tabIndex={-1} data-bottom="800">
            ผลคะแนน
          </div>
          <dialog open>
            <button type="button" data-bottom="800">
              ปิด
            </button>
          </dialog>
        </main>
        {hasNavigation && (
          <nav
            ref={navigationRef}
            style={{ position }}
            data-top="700"
            data-bottom="780"
          >
            <a href="/exams" data-bottom="800">
              แบบทดสอบ
            </a>
          </nav>
        )}
        {isWatching && <Watcher navigationRef={navigationRef} />}
      </>
    );
  }

  const button = (name: string) => screen.getByRole('button', { name });
  const link = (name: string) => screen.getByRole('link', { name });
  const field = () => screen.getByRole('textbox', { name: 'ชื่อ' });
  const shown = () => revealSpy.mock.calls.map(([element]) => element);

  beforeEach(() => {
    vi.stubGlobal('innerHeight', 780);
    Object.defineProperty(Element.prototype, 'scrollIntoView', {
      configurable: true,
      value(this: Element, options: ScrollIntoViewOptions) {
        revealSpy(this, options);
      },
    });
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
      function (this: Element) {
        const top = Number(this.getAttribute('data-top') ?? 0);
        const bottom = Number(this.getAttribute('data-bottom') ?? 0);
        return new DOMRect(0, top, 0, bottom - top);
      },
    );
  });

  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
  });

  describe('normal behavior', () => {
    it('should bring a control out from behind the navigation', () => {
      render(<Site />);

      button('เปิดคำใบ้').focus();

      expect(revealSpy).toHaveBeenCalledExactlyOnceWith(button('เปิดคำใบ้'), {
        block: 'nearest',
        inline: 'nearest',
      });
    });

    it('should show the whole label of a choice', () => {
      render(<Site />);

      screen.getByRole('radio').focus();

      expect(shown()).toEqual([screen.getByTestId('choice')]);
    });

    it('should leave a control that the navigation does not cover', () => {
      render(<Site />);

      button('ส่งคำตอบ').focus();

      expect(revealSpy).not.toHaveBeenCalled();
    });
  });

  describe('the element is wholly under the navigation', () => {
    it('should bring it out', () => {
      render(<Site />);

      button('ดูเรื่องราว').focus();

      expect(shown()).toEqual([button('ดูเรื่องราว')]);
    });
  });

  describe('the element is wholly below the window', () => {
    // As when the window gets the focus back after the learner scrolled away.
    it('should not jump to it', () => {
      render(<Site />);

      button('ถัดไป').focus();

      expect(revealSpy).not.toHaveBeenCalled();
    });
  });

  describe('Tab does not reach the element', () => {
    it('should leave the page where the focus was put', () => {
      render(<Site />);

      screen.getByTestId('part').focus();

      expect(document.activeElement).toBe(screen.getByTestId('part'));
      expect(revealSpy).not.toHaveBeenCalled();
    });
  });

  describe('the focus is not from the keyboard', () => {
    it('should leave the page when the focus is not shown', () => {
      render(<Site />);
      const control = button('เปิดคำใบ้');
      vi.spyOn(control, 'matches').mockImplementation(
        (selector: string) =>
          !selector.includes(':focus-visible') &&
          Element.prototype.matches.call(control, selector),
      );

      control.focus();

      expect(revealSpy).not.toHaveBeenCalled();
    });

    it('should leave the page when a field is pressed', () => {
      render(<Site />);

      fireEvent.pointerDown(field());
      field().focus();

      expect(revealSpy).not.toHaveBeenCalled();
    });

    it('should follow the keyboard again after a press', () => {
      render(<Site />);
      fireEvent.pointerDown(document.body);

      fireEvent.keyDown(document.body, { key: 'Tab' });
      field().focus();

      expect(shown()).toEqual([field()]);
    });
  });

  describe('the focus is not on an element of the page', () => {
    it.each`
      place                  | target
      ${'the navigation'}    | ${() => link('แบบทดสอบ')}
      ${'the header'}        | ${() => link('โลโก้')}
      ${'the page as whole'} | ${() => screen.getByRole('main')}
      ${'an open dialog'}    | ${() => button('ปิด')}
    `('should not scroll for $place', ({ target }) => {
      render(<Site />);

      target().focus();

      expect(document.activeElement).toBe(target());
      expect(revealSpy).not.toHaveBeenCalled();
    });
  });

  describe('the navigation is not at the bottom', () => {
    it('should not scroll', () => {
      render(<Site position="static" />);

      button('เปิดคำใบ้').focus();

      expect(revealSpy).not.toHaveBeenCalled();
    });
  });

  describe('the navigation is gone', () => {
    it('should stop following the focus', () => {
      const { rerender } = render(<Site />);

      rerender(<Site isWatching={false} />);
      button('เปิดคำใบ้').focus();

      expect(revealSpy).not.toHaveBeenCalled();
    });

    it('should follow nothing without a navigation', () => {
      render(<Site hasNavigation={false} />);

      button('เปิดคำใบ้').focus();

      expect(revealSpy).not.toHaveBeenCalled();
    });
  });
});
