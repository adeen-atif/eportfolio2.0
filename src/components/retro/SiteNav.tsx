import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export interface NavItem {
  label: string;
  /** In-page anchor. */
  id?: string;
  /** Route. */
  to?: string;
  /** Section a route item stands for when it is previewed on the page. */
  spy?: string;
}

export const HOME_NAV: NavItem[] = [
  { label: 'About', id: 'about' },
  { label: 'Projects', id: 'projects' },
  { label: 'Experience', id: 'experience' },
  { label: 'Leadership', id: 'leadership' },
  { label: 'Resources', id: 'resources' },
  { label: 'Blog', to: '/blog', spy: 'blog' },
  { label: 'Contact', id: 'find-me' }
];

interface SiteNavProps {
  items?: NavItem[];
  /** Label of the item to mark as current. */
  active?: string;
}

/**
 * Grey system bar pinned to the top of every page: a black logo tile on the
 * left, then the destinations. Sticky, so there is always a way out of
 * wherever you are.
 */
const SiteNav = ({ items = HOME_NAV, active }: SiteNavProps) => {
  const navigate = useNavigate();
  const progressRef = useRef<HTMLSpanElement | null>(null);
  const [section, setSection] = useState<string | null>(null);

  // Marks the section being read and draws page progress along the bar.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }

      let reading: string | null = null;
      let last: string | null = null;
      items.forEach((item) => {
        const el = document.getElementById(item.id ?? item.spy ?? '');
        if (!el) return;
        last = item.label;
        if (el.getBoundingClientRect().top <= window.innerHeight * 0.35) {
          reading = item.label;
        }
      });
      // A short final section may never reach the line.
      setSection(max > 0 && progress > 0.995 ? last : reading);
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [items]);

  const go = (item: NavItem) => {
    if (item.to) {
      navigate(item.to);
      return;
    }
    const el = document.getElementById(item.id ?? '');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    else navigate(`/#${item.id}`);
  };

  const itemClass = (current: boolean) =>
    `px-2 py-1 text-[13px] sm:text-sm font-semibold whitespace-nowrap border-2 ${
      current
        ? 'border-black bg-black text-white'
        : 'border-transparent hover:border-black'
    }`;

  return (
    <header className="sticky top-0 z-50 bg-chrome border-b-2 border-black">
      <nav className="mx-auto max-w-6xl px-3 sm:px-5">
        <div className="flex items-center gap-2 sm:gap-4 py-2">
          <Link
            to="/"
            aria-label="Home"
            className="shrink-0 w-9 h-9 border-2 border-black bg-black text-white grid place-items-center font-display text-sm leading-none"
          >
            AA
          </Link>

          <ul className="flex flex-wrap items-center gap-x-0.5 gap-y-1 sm:gap-1">
            {items.map((item) => {
              const current = (active ?? section) === item.label;
              return (
                <li key={item.label}>
                  {item.to ? (
                    <Link
                      to={item.to}
                      className={itemClass(current)}
                      aria-current={
                        current ? (active ? 'page' : 'location') : undefined
                      }
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => go(item)}
                      className={itemClass(current)}
                      aria-current={current ? 'location' : undefined}
                    >
                      {item.label}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
      <span
        ref={progressRef}
        aria-hidden="true"
        className="absolute left-0 bottom-0 h-[3px] w-full bg-black origin-left"
        style={{ transform: 'scaleX(0)' }}
      />
    </header>
  );
};

export default SiteNav;
