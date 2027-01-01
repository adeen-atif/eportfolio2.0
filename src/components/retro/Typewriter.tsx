import React, { useEffect, useState } from 'react';
import { prefersReducedMotion } from '@/lib/motion';

const TYPE_MS = 70;
const ERASE_MS = 35;
const HOLD_MS = 1600;

/** Types, holds and erases each phrase in turn. Decorative: hide it from
 *  assistive tech and provide the phrases as plain text alongside. */
const Typewriter = ({ phrases }: { phrases: string[] }) => {
  const [index, setIndex] = useState(0);
  const [length, setLength] = useState(phrases[0].length);
  const [erasing, setErasing] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const phrase = phrases[index];

    const step = () => {
      if (!erasing && length === phrase.length) setErasing(true);
      else if (erasing && length === 0) {
        setErasing(false);
        setIndex((i) => (i + 1) % phrases.length);
      } else setLength((n) => n + (erasing ? -1 : 1));
    };

    const wait =
      !erasing && length === phrase.length
        ? HOLD_MS
        : erasing
          ? ERASE_MS
          : TYPE_MS;
    const timer = setTimeout(step, wait);
    return () => clearTimeout(timer);
  }, [phrases, index, length, erasing]);

  return (
    <>
      {phrases[index].slice(0, length)}
      <span className="caret" />
    </>
  );
};

export default Typewriter;
