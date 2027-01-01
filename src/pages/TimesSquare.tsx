import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import * as Dialog from '@radix-ui/react-dialog';
import { Pause, Play, X } from 'lucide-react';
import { prefersReducedMotion } from '@/lib/motion';
import {
  REAL_SCREEN,
  SCREENS,
  TICKER,
  type Screen
} from '@/components/timessquare/screens';
import '@/components/timessquare/times-square.css';

/** How often one of the screens changes over. */
const REFRESH_MS = 2200;

/** Which screens hang on which building, top to bottom. Wide ones span it. */
const LEFT = ['ary', 'mcit', 'ticketwala', 'summit', 'bybit', 'tedx'];
const RIGHT = ['consulate', 'hackfest', 'students', 'nasa', 'wro', 'badminton'];
const WIDE = new Set(['ticketwala', 'tedx', 'students', 'nasa']);

const byId = Object.fromEntries(SCREENS.map((s) => [s.id, s]));

const colors = (s: Screen) =>
  ({ '--c': s.color, '--ink': s.ink }) as React.CSSProperties;

/** Flat buildings behind the screens: [x, top, width], in a 1440 x 900 box. */
const SKYLINE = [
  [0, 90, 130],
  [130, 20, 110],
  [240, 60, 170],
  [410, 130, 120],
  [530, 10, 90],
  [840, 70, 130],
  [970, 150, 110],
  [1080, 30, 150],
  [1230, 100, 90],
  [1320, 50, 120]
];

const Skyline = () => (
  <svg
    className="ts-skyline"
    viewBox="0 0 1440 900"
    preserveAspectRatio="xMidYMin slice"
    aria-hidden="true"
  >
    <defs>
      <pattern
        id="ts-windows"
        width="44"
        height="48"
        patternUnits="userSpaceOnUse"
      >
        <rect x="6" y="8" width="10" height="14" fill="#f7c65a" />
        <rect x="28" y="8" width="10" height="14" fill="#2b3153" />
        <rect x="6" y="32" width="10" height="14" fill="#2b3153" />
        <rect x="28" y="32" width="10" height="14" fill="#7fa6ff" />
      </pattern>
    </defs>
    {SKYLINE.map(([x, y, w], i) => (
      <g key={x}>
        <rect
          x={x}
          y={y}
          width={w}
          height={900 - y}
          fill={i % 2 ? '#1b2040' : '#161a35'}
        />
        <rect
          x={x + 8}
          y={y + 10}
          width={w - 16}
          height={890 - y}
          fill="url(#ts-windows)"
          opacity="0.7"
        />
      </g>
    ))}
  </svg>
);

const Taxi = () => (
  <svg className="ts-car" viewBox="0 0 110 40">
    <path
      d="M4 32V20q0-4 5-4h15L36 4h34l14 12h16q7 0 7 7v9z"
      fill="#FFD400"
    />
    <path d="M31 16 39 8h13v8zM56 8h12l9 8H56z" fill="#0b0e22" />
    <rect x="47" y="0" width="13" height="4" fill="#fff" />
    <path d="M6 23h100" stroke="#000" strokeWidth="3" strokeDasharray="4 4" />
    <circle cx="27" cy="32" r="7" fill="#000" />
    <circle cx="84" cy="32" r="7" fill="#000" />
    <circle cx="27" cy="32" r="3" fill="#aab" />
    <circle cx="84" cy="32" r="3" fill="#aab" />
  </svg>
);

const TimesSquare = () => {
  const [paused, setPaused] = useState(prefersReducedMotion);
  const [refreshing, setRefreshing] = useState<number | null>(null);
  const [open, setOpen] = useState<Screen | null>(null);

  useEffect(() => {
    if (paused || open) return;
    // Steps of 5 through 12 visit every screen without neighbours in a row
    const timer = setInterval(
      () => setRefreshing((n) => ((n ?? 0) + 5) % SCREENS.length),
      REFRESH_MS
    );
    return () => clearInterval(timer);
  }, [paused, open]);

  const board = (id: string) => {
    const s = byId[id];
    return (
      <button
        key={id}
        type="button"
        onClick={() => setOpen(s)}
        className={[
          'ts-screen',
          s.image ? '' : 'ts-only-type',
          WIDE.has(id) ? 'ts-wide' : '',
          !paused && refreshing !== null && SCREENS[refreshing].id === id
            ? 'ts-refresh'
            : ''
        ].join(' ')}
        style={colors(s)}
      >
        {s.image && (
          <img src={s.image} alt="" style={{ objectPosition: s.focus }} />
        )}
        <span className="ts-copy">
          <span className="ts-type">{s.big}</span>
          <span className="ts-small">{s.small}</span>
        </span>
      </button>
    );
  };

  return (
    <main className={`ts ${paused ? 'ts-paused' : ''}`}>
      <Helmet>
        <title>Adeen Atif, as seen in Times Square</title>
        <meta
          name="description"
          content="Adeen Atif, AI engineer and product lead. The talks, stages and products behind the screen in Times Square."
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Anton&family=Doto:wght@900&display=swap"
        />
      </Helmet>

      <Skyline />

      <div className="ts-block">
        <div className="ts-wing ts-left">{LEFT.map(board)}</div>

        <div className="ts-tower">
          <div className="ts-name">
            <h1 className="ts-type">Adeen Atif</h1>
            <p>AI engineer and product lead, as seen in Times Square</p>
          </div>

          <div className="ts-real">
            {REAL_SCREEN.photo ? (
              <img src={REAL_SCREEN.photo} alt={REAL_SCREEN.alt} />
            ) : (
              <p className="p-3 text-sm font-semibold">
                Times Square photo goes here
              </p>
            )}
          </div>

          <nav className="ts-links" aria-label="Contact">
            <a
              href="https://cal.com/adeen-atif-pcnb4e/15min"
              target="_blank"
              rel="noopener noreferrer"
            >
              Book a call
            </a>
            <a href="mailto:adynatif@gmail.com">Email</a>
            <a
              href="https://www.linkedin.com/in/adeen-atif/"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
            <Link to="/">Main site</Link>
          </nav>
        </div>

        <div className="ts-wing ts-right">{RIGHT.map(board)}</div>
      </div>

      <div className="ts-ticker">
        <p className="sr-only">{TICKER.join('. ')}.</p>
        <div aria-hidden="true">
          {[0, 1, 2, 3].flatMap((n) =>
            TICKER.map((t) => <span key={`${n}${t}`}>{t}</span>)
          )}
        </div>
        <button
          type="button"
          onClick={() => setPaused((v) => !v)}
          aria-label={paused ? 'Play motion' : 'Pause motion'}
          className="absolute right-0 inset-y-0 w-11 grid place-items-center bg-black text-white hover:bg-white hover:text-black"
        >
          {paused ? (
            <Play className="w-4 h-4" fill="currentColor" />
          ) : (
            <Pause className="w-4 h-4" fill="currentColor" />
          )}
        </button>
      </div>

      <div className="ts-street" aria-hidden="true">
        <Taxi />
        <Taxi />
        <Taxi />
      </div>

      <Dialog.Root
        open={open !== null}
        onOpenChange={(isOpen) => !isOpen && setOpen(null)}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75" />
          {open && (
            <Dialog.Content className="ts-dialog" style={colors(open)}>
              {open.image && (
                <img
                  src={open.image}
                  alt={open.alt}
                  style={{ objectPosition: open.focus }}
                />
              )}
              <div className="p-5 sm:p-7">
                <Dialog.Title className="ts-type text-5xl sm:text-7xl">
                  {open.big}
                </Dialog.Title>
                <Dialog.Description className="mt-3 text-lg font-semibold">
                  {open.small}
                </Dialog.Description>
                <p className="mt-1">{open.place}</p>
              </div>
              <Dialog.Close
                aria-label="Close"
                className="absolute right-0 top-0 w-12 h-12 grid place-items-center bg-white text-black hover:bg-black hover:text-white"
              >
                <X className="w-6 h-6" strokeWidth={3} />
              </Dialog.Close>
            </Dialog.Content>
          )}
        </Dialog.Portal>
      </Dialog.Root>
    </main>
  );
};

export default TimesSquare;
