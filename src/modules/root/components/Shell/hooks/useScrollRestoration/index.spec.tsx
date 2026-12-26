import { act, fireEvent, render, screen } from '@testing-library/react';
import { StrictMode, useState, type ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LoadingStatus from 'common/components/LoadingStatus';
import type { UseScrollRestorationParams } from './types';

describe('useScrollRestoration()', async () => {
  const { default: useScrollRestoration } = await import('.');

  const scrollToSpy = vi.fn((_x: number, y: number) => {
    vi.stubGlobal('scrollY', y);
  });

  // NOTE: jsdom has no fonts.
  let fontsReady = Promise.resolve();
  Object.defineProperty(document, 'fonts', {
    value: {
      get ready() {
        return fontsReady;
      },
    },
  });

  type Location = UseScrollRestorationParams['location'];
  const course: Location = { key: 'a', pathname: '/course' };
  const lesson: Location = { key: 'b', pathname: '/lessons/design-1' };

  const loading = <LoadingStatus />;
  const content = (
    <>
      <h1 tabIndex={-1}>บท</h1>
      <button type="button">ต่อไป</button>
    </>
  );

  function Frame({
    location,
    children,
  }: {
    location: Location;
    children: ReactNode;
  }) {
    const [main, setMain] = useState<HTMLElement | null>(null);
    useScrollRestoration({ main, location });
    return (
      <main ref={setMain} tabIndex={-1}>
        {children}
      </main>
    );
  }

  const show = (location: Location, children: ReactNode) => (
    <StrictMode>
      <Frame location={location}>{children}</Frame>
    </StrictMode>
  );

  // What is watched in the page is reported just after a change.
  const settle = () => act(async () => {});

  /** As the learner does, or as the browser reports a scroll of its own. */
  const scrollPage = (y: number) => {
    vi.stubGlobal('scrollY', y);
    fireEvent.scroll(window);
  };

  const setVisibility = (state: DocumentVisibilityState) => {
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state);
    fireEvent(document, new Event('visibilitychange'));
  };

  /** As when the learner leaves the tab, or the document. */
  const hidePage = () => setVisibility('hidden');

  /** Keeps the fonts loading until the function it returns is called. */
  const holdFonts = () => {
    let finish = () => {};
    fontsReady = new Promise<void>((resolve) => {
      finish = resolve;
    });
    return () => act(async () => finish());
  };

  /** Leaves the course scrolled to 1200 and goes back to it from a lesson. */
  const goBackToCourse = async (children: ReactNode) => {
    const view = render(show(course, content));
    scrollPage(1200);
    view.rerender(show(lesson, content));
    await settle();
    scrollPage(300);
    scrollToSpy.mockClear();
    view.rerender(show(course, children));
    await settle();
    const change = async (next: ReactNode) => {
      view.rerender(show(course, next));
      await settle();
    };
    return { ...view, change };
  };

  const moves = () => scrollToSpy.mock.calls.map(([, y]) => y);

  beforeEach(() => {
    sessionStorage.clear();
    vi.stubGlobal('scrollTo', scrollToSpy);
    vi.stubGlobal('scrollY', 0);
    fontsReady = Promise.resolve();
  });

  describe('another page is opened', () => {
    it('should start it at the top', async () => {
      const view = render(show(course, content));
      scrollPage(1200);
      scrollToSpy.mockClear();

      view.rerender(show(lesson, content));
      await settle();

      expect(window.scrollY).toBe(0);
      expect(moves()).not.toContain(1200);
    });

    it('should stay at the top when its content comes later', async () => {
      const view = render(show(course, content));
      scrollPage(1200);
      view.rerender(show(lesson, loading));
      scrollToSpy.mockClear();

      view.rerender(show(lesson, content));
      await settle();

      expect(moves()).toEqual([]);
    });
  });

  describe('the learner goes back to a page', () => {
    it('should put it where it was at once when its content is there', async () => {
      await goBackToCourse(content);

      expect(window.scrollY).toBe(1200);
    });

    it('should wait at the top while it loads', async () => {
      await goBackToCourse(loading);

      expect(window.scrollY).toBe(0);
    });

    it('should put it where it was once it has loaded', async () => {
      const { change } = await goBackToCourse(loading);

      await change(content);

      expect(window.scrollY).toBe(1200);
    });

    it('should wait for every part, however tall the page already is', async () => {
      const { change } = await goBackToCourse(loading);
      vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(9000);

      await change(
        <>
          {content}
          {loading}
        </>,
      );

      expect(window.scrollY).toBe(0);
    });

    it('should wait for the fonts, which change the height of the text', async () => {
      const { change } = await goBackToCourse(loading);
      const finishFonts = holdFonts();

      await change(content);
      const before = window.scrollY;
      await finishFonts();

      expect(before).toBe(0);
      expect(window.scrollY).toBe(1200);
    });

    it('should move it once, whatever changes afterwards', async () => {
      const { change } = await goBackToCourse(loading);
      await change(content);
      scrollPage(700);
      scrollToSpy.mockClear();

      await change(
        <>
          {content}
          <p>บันทึกแล้ว</p>
        </>,
      );

      expect(moves()).toEqual([]);
    });
  });

  describe('a part starts to load while the fonts load', () => {
    it('should wait for that part too', async () => {
      const { change } = await goBackToCourse(loading);
      const finishFonts = holdFonts();
      await change(content);
      await change(
        <>
          {content}
          {loading}
        </>,
      );

      await finishFonts();
      const before = window.scrollY;
      await change(content);

      expect(before).toBe(0);
      expect(window.scrollY).toBe(1200);
    });
  });

  describe('the learner does something before the content is there', () => {
    it.each([
      [
        'turns the wheel',
        () => fireEvent.wheel(window, { deltaY: 40, deltaX: 3 }),
      ],
      ['touches the page', () => fireEvent.pointerDown(document.body)],
      ['presses a key', () => fireEvent.keyDown(document.body, { key: 'Tab' })],
      [
        'presses an arrow key',
        () => fireEvent.keyDown(document.body, { key: 'ArrowDown' }),
      ],
      ['moves the focus', () => act(() => screen.getByRole('button').focus())],
      [
        'moves the focus to the title of a part',
        () => act(() => screen.getByRole('heading', { level: 2 }).focus()),
      ],
      ['scrolls', () => scrollPage(80)],
    ])('should leave their place when the learner %s', async (_case, doIt) => {
      const { change } = await goBackToCourse(
        <>
          <button type="button">เมนู</button>
          <h2 tabIndex={-1}>ผลคะแนน</h2>
          {loading}
        </>,
      );
      doIt();
      scrollToSpy.mockClear();

      await change(content);

      expect(moves()).toEqual([]);
    });

    it('should leave their place when they do so while the fonts load', async () => {
      const { change } = await goBackToCourse(loading);
      const finishFonts = holdFonts();
      await change(content);
      fireEvent.pointerDown(document.body);
      scrollToSpy.mockClear();

      await finishFonts();

      expect(moves()).toEqual([]);
    });

    it('should remember that place for the next time', async () => {
      const view = await goBackToCourse(loading);
      fireEvent.pointerDown(document.body);
      view.rerender(show(lesson, content));
      scrollToSpy.mockClear();

      view.rerender(show(course, content));
      await settle();

      expect(window.scrollY).toBe(0);
    });
  });

  describe('something else happens before the content is there', () => {
    it.each([
      [
        'a swipe to go back still moves sideways',
        () => fireEvent.wheel(window, { deltaX: 40, deltaY: 3 }),
      ],
      [
        'a shortcut of the browser is pressed',
        () =>
          fireEvent.keyDown(document.body, { key: 'ArrowLeft', altKey: true }),
      ],
      [
        'a shortcut with the control key is pressed',
        () => fireEvent.keyDown(document.body, { key: 'r', ctrlKey: true }),
      ],
      [
        'a shortcut with the meta key is pressed',
        () => fireEvent.keyDown(document.body, { key: '[', metaKey: true }),
      ],
      [
        'the back button of the mouse is pressed',
        () => fireEvent.pointerDown(document.body, { button: 3 }),
      ],
      [
        'the forward button of the mouse is pressed',
        () => fireEvent.pointerDown(document.body, { button: 4 }),
      ],
      [
        'a press moves the focus to the page itself',
        () => act(() => screen.getByRole('main').focus()),
      ],
      ['the browser reports the top', () => scrollPage(0)],
      [
        'F5 loads the page again',
        () => fireEvent.keyDown(document.body, { key: 'F5' }),
      ],
    ])('should still put it where it was when %s', async (_case, happen) => {
      const { change } = await goBackToCourse(loading);
      happen();

      await change(content);

      expect(window.scrollY).toBe(1200);
    });

    // The key alone: what follows it decides.
    it.each(['Shift', 'Control', 'Alt', 'Meta'])(
      'should still put it where it was when %s is pressed alone',
      async (key) => {
        const { change } = await goBackToCourse(loading);
        fireEvent.keyDown(document.body, { key });

        await change(content);

        expect(window.scrollY).toBe(1200);
      },
    );

    it('should still do so when the title takes the focus', async () => {
      const { change } = await goBackToCourse(
        <>
          <h1 tabIndex={-1}>คอร์ส</h1>
          {loading}
        </>,
      );
      act(() => screen.getByRole('heading').focus());

      await change(content);

      expect(window.scrollY).toBe(1200);
    });
  });

  describe('the page is left before its content is there', () => {
    it('should keep where it was for the next time', async () => {
      const view = await goBackToCourse(loading);
      view.rerender(show(lesson, content));
      await settle();

      view.rerender(show(course, content));
      await settle();

      expect(window.scrollY).toBe(1200);
    });
  });

  describe('the page is left while the fonts load', () => {
    it('should not move the next page', async () => {
      const view = await goBackToCourse(loading);
      const finishFonts = holdFonts();
      await view.change(content);
      view.rerender(show(lesson, content));
      scrollToSpy.mockClear();

      await finishFonts();

      expect(moves()).not.toContain(1200);
    });
  });

  describe('the page is loaded again', () => {
    it('should put it where it was once it has loaded', async () => {
      const first = render(show(course, content));
      scrollPage(900);
      hidePage();
      first.unmount();
      vi.stubGlobal('scrollY', 0);

      const second = render(show(course, loading));
      second.rerender(show(course, content));
      await settle();

      expect(window.scrollY).toBe(900);
    });

    it('should start another address with the same key at the top', async () => {
      const first = render(show(course, content));
      scrollPage(900);
      hidePage();
      first.unmount();
      vi.stubGlobal('scrollY', 0);

      render(show({ key: course.key, pathname: '/exams' }, content));
      await settle();

      expect(window.scrollY).toBe(0);
    });

    it('should work without storage of the tab', async () => {
      const refuse = () => {
        throw new Error('denied');
      };
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(refuse);
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(refuse);
      const view = render(show(course, content));
      scrollPage(900);

      hidePage();
      view.rerender(show(lesson, content));
      scrollPage(300);
      view.rerender(show(course, content));
      await settle();

      expect(window.scrollY).toBe(900);
    });
  });

  describe('what is stored is not a list of positions', () => {
    it.each(['null', '5', '"900"', '{"a /course":"900"}', '{'])(
      'should start at the top and store anew over %s',
      async (stored) => {
        sessionStorage.setItem('database-camp:scroll-positions', stored);
        render(show(course, content));
        await settle();
        const startedAt = window.scrollY;

        scrollPage(900);
        hidePage();

        expect(startedAt).toBe(0);
        expect(sessionStorage.getItem('database-camp:scroll-positions')).toBe(
          '{"a /course":900}',
        );
      },
    );
  });

  describe('the page is hidden before the browser reports its scroll', () => {
    it('should store where it is by then', () => {
      render(show(course, content));
      scrollPage(300);
      vi.stubGlobal('scrollY', 900);

      hidePage();

      expect(sessionStorage.getItem('database-camp:scroll-positions')).toBe(
        '{"a /course":900}',
      );
    });
  });

  describe('the page is hidden before going back to the top is reported', () => {
    it('should store the top', () => {
      render(show(course, content));
      scrollPage(300);
      vi.stubGlobal('scrollY', 0);

      hidePage();

      expect(sessionStorage.getItem('database-camp:scroll-positions')).toBe(
        '{"a /course":0}',
      );
    });
  });

  describe('the top is reported only once loading has failed', () => {
    it('should keep the place it goes back to', async () => {
      const { change } = await goBackToCourse(loading);
      scrollToSpy.mockImplementationOnce(() => {});
      await change(<p>โหลดไม่สำเร็จ</p>);

      scrollPage(0);
      hidePage();

      expect(sessionStorage.getItem('database-camp:scroll-positions')).toBe(
        '{"a /course":1200,"b /lessons/design-1":300}',
      );
    });
  });

  describe('the page is hidden while it waits at the top', () => {
    it('should keep the place it goes back to', async () => {
      await goBackToCourse(loading);

      hidePage();

      expect(sessionStorage.getItem('database-camp:scroll-positions')).toBe(
        '{"a /course":1200,"b /lessons/design-1":300}',
      );
    });
  });

  describe('the page is hidden after it came back too short to scroll', () => {
    it('should keep the place it goes back to', async () => {
      const { change } = await goBackToCourse(loading);
      // Such as when loading failed.
      scrollToSpy.mockImplementationOnce(() => {});
      await change(<p>โหลดไม่สำเร็จ</p>);

      hidePage();

      expect(sessionStorage.getItem('database-camp:scroll-positions')).toBe(
        '{"a /course":1200,"b /lessons/design-1":300}',
      );
    });
  });

  describe('the page is hidden before a scroll while waiting is reported', () => {
    it('should store where the learner is by then', async () => {
      await goBackToCourse(loading);
      vi.stubGlobal('scrollY', 250);

      hidePage();

      expect(sessionStorage.getItem('database-camp:scroll-positions')).toBe(
        '{"a /course":250,"b /lessons/design-1":300}',
      );
    });
  });

  describe('the page stays visible', () => {
    it('should store nothing yet', () => {
      render(show(course, content));
      scrollPage(900);

      setVisibility('visible');

      expect(
        sessionStorage.getItem('database-camp:scroll-positions'),
      ).toBeNull();
    });
  });

  describe('there is no page yet', () => {
    it('should keep what is stored', () => {
      sessionStorage.setItem('database-camp:scroll-positions', '{"a /":900}');
      function Pageless() {
        useScrollRestoration({ main: null, location: course });
        return null;
      }
      render(<Pageless />);

      hidePage();

      expect(sessionStorage.getItem('database-camp:scroll-positions')).toBe(
        '{"a /":900}',
      );
    });
  });

  describe('the first entry of a tab, which has the key `default`', () => {
    const first: Location = { key: 'default', pathname: '/course' };

    const loadedBy = (type: NavigationTimingType) => {
      vi.spyOn(performance, 'getEntriesByType').mockReturnValue([
        { type } as unknown as PerformanceEntry,
      ]);
    };

    const openStored = async (location: Location) => {
      sessionStorage.setItem(
        'database-camp:scroll-positions',
        `{"${location.key} /course":900}`,
      );
      const view = render(show(location, content));
      await settle();
      return view;
    };

    it('should start at the top when its address is opened anew', async () => {
      loadedBy('navigate');

      await openStored(first);

      expect(window.scrollY).toBe(0);
    });

    it('should not return to the old place of that address later', async () => {
      loadedBy('navigate');
      const view = await openStored(first);
      view.rerender(show(lesson, content));

      view.rerender(show(first, content));
      await settle();

      expect(window.scrollY).toBe(0);
    });

    it.each<NavigationTimingType>(['reload', 'back_forward'])(
      'should be put where it was after a %s',
      async (type) => {
        loadedBy(type);

        await openStored(first);

        expect(window.scrollY).toBe(900);
      },
    );

    it('should be put where it was when the learner goes back to it', async () => {
      loadedBy('navigate');
      const view = render(show(first, content));
      scrollPage(1200);
      view.rerender(show(lesson, content));

      view.rerender(show(first, content));
      await settle();

      expect(window.scrollY).toBe(1200);
    });

    it('should leave other entries of a page opened anew as they were', async () => {
      loadedBy('navigate');

      await openStored(course);

      expect(window.scrollY).toBe(900);
    });
  });

  describe('it is in use', () => {
    it('should keep the browser from restoring by itself', () => {
      const view = render(show(course, content));
      const inUse = window.history.scrollRestoration;

      view.unmount();

      expect(inUse).toBe('manual');
      expect(window.history.scrollRestoration).toBe('auto');
    });
  });
});
