import React, { useState } from 'react';
import { useInView } from '@/hooks/use-in-view';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Milliseconds, for staggering siblings. */
  delay?: number;
}

/**
 * Paints its contents in from the top in discrete steps the first time they
 * scroll into view, like an old desktop drawing a window. It wraps rather
 * than extends Window so it never fights that component's hover transform.
 */
const Reveal = ({ children, className = '', delay = 0 }: RevealProps) => {
  const { ref, inView } = useInView<HTMLDivElement>({
    once: true,
    rootMargin: '0px 0px -10% 0px'
  });
  // Dropped once finished: a wrapper hidden and shown again at a breakpoint
  // would otherwise replay it.
  const [done, setDone] = useState(false);

  return (
    <div
      ref={ref}
      className={`${
        done ? '' : inView ? 'reveal reveal-in' : 'reveal'
      } ${className}`}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) setDone(true);
      }}
      style={delay && !done ? { animationDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
};

export default Reveal;
