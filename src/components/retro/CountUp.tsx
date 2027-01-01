import React, { useEffect, useState } from 'react';
import { useInView } from '@/hooks/use-in-view';
import { prefersReducedMotion } from '@/lib/motion';

const DURATION = 1100;

/** Counts the leading figure up from zero on first view, keeping whatever
 *  surrounds it: "1,000+", "98%", "4 yrs". */
const CountUp = ({ value }: { value: string }) => {
  const { ref, inView } = useInView<HTMLSpanElement>({
    once: true,
    rootMargin: '0px 0px -10% 0px'
  });
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const match = value.match(/^([\d,]+)(.*)$/);
    if (!inView || !match || prefersReducedMotion()) return;
    const target = Number(match[1].replace(/,/g, ''));

    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / DURATION));
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(
        `${Math.round(target * eased).toLocaleString('en-US')}${match[2]}`
      );
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      setShown(value);
    };
  }, [inView, value]);

  return <span ref={ref}>{shown}</span>;
};

export default CountUp;
