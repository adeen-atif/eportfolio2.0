import { useEffect, useRef, useState } from 'react';

interface Options {
  /** Stop watching after the first time it appears. */
  once?: boolean;
  rootMargin?: string;
}

/** Tracks whether an element is on screen. */
export function useInView<T extends Element>({
  once = false,
  rootMargin = '0px'
}: Options = {}) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && once) observer.disconnect();
      },
      { rootMargin }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [once, rootMargin]);

  return { ref, inView };
}
