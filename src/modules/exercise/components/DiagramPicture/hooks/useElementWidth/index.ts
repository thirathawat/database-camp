import { useLayoutEffect, useRef, useState } from 'react';
import type { UseElementWidthReturn } from './types';

export default function useElementWidth<
  Element extends HTMLElement,
>(): UseElementWidthReturn<Element> {
  const ref = useRef<Element>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }
    const handleResize: ResizeObserverCallback = (entries) =>
      setWidth(entries[0]?.contentRect.width ?? 0);
    // NOTE: The observer reports a frame later, which is after a page that goes
    // back to its place has been scrolled there.
    setWidth(element.getBoundingClientRect().width);
    const observer = new ResizeObserver(handleResize);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { ref, width };
}
