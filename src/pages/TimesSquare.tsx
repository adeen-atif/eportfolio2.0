import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Pause, Play } from 'lucide-react';
import { prefersReducedMotion } from '@/lib/motion';
import {
  REAL_SCREEN,
  SCREENS,
  TICKER
} from '@/components/timessquare/screens';
import { drawCity } from '@/components/timessquare/city';
import '@/components/timessquare/times-square.css';

/** Distance between stops, in px along the avenue. */
const BLOCK = 1100;
/** Scroll spent per stop, as a share of the viewport. */
const STOP_VH = 75;
/** Props further behind the camera than this are gone. */
const BEHIND = -500;
/** Screens fade in over the last block before this. */
const SIGHT = BLOCK * 3.5;

const clamp = (n: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, n));

/** Lingers at each stop and moves quickly between them. */
const dwell = (s: number) => {
  const i = Math.floor(s);
  const t = clamp((s - i - 0.15) / 0.7, 0, 1);
  return i + t * t * (3 - 2 * t);
};

/** How long the camera takes to catch up with the scroll, in ms. */
const FOLLOW_MS = 130;

const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** The light at each stop, blended between them as you walk. */
const GLOW = ['#FFD400', ...SCREENS.map((s) => s.color), '#FFD400'].map(rgb);

const glowAt = (stop: number) => {
  const i = clamp(Math.floor(stop), 0, GLOW.length - 1);
  const next = GLOW[Math.min(i + 1, GLOW.length - 1)];
  return GLOW[i]
    .map((v, k) => Math.round(v + (next[k] - v) * (stop - i)))
    .join(', ');
};

const TimesSquare = () => {
  const [still] = useState(prefersReducedMotion);
  const [paused, setPaused] = useState(false);
  const walkRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const signRef = useRef<HTMLDivElement | null>(null);
  const towerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const screenRefs = useRef<Array<HTMLElement | null>>([]);

  // Scroll sets a target and the camera eases towards it. Nothing here re-renders.
  useEffect(() => {
    if (still) return;
    let frame = 0;
    let last = 0;
    let camera: number | null = null;
    const ctx = canvasRef.current?.getContext('2d') ?? null;

    /** Measured from the laid out page, so a phone's collapsing address bar
     *  cannot shift it. */
    const target = () => {
      const walk = walkRef.current;
      const stage = stageRef.current;
      if (!walk || !stage) return 0;
      const length = walk.offsetHeight - stage.offsetHeight;
      const walked = -walk.getBoundingClientRect().top / Math.max(1, length);
      return dwell(clamp(walked, 0, 1) * (SCREENS.length + 1)) * BLOCK;
    };

    const paint = (camera: number) => {
      const stage = stageRef.current;
      const canvas = canvasRef.current;
      if (!stage) return;
      const vw = stage.clientWidth;
      const vh = stage.clientHeight;
      const narrow = vw < 768;

      const place = (
        el: HTMLElement | null,
        depth: number,
        x: number,
        y: number,
        turn: number
      ) => {
        if (!el) return;
        const ahead = depth - camera;
        const shown = ahead > BEHIND && ahead < SIGHT;
        el.style.visibility = shown ? 'visible' : 'hidden';
        if (!shown) return;
        el.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${-ahead}px) rotateY(${turn}deg)`;
        el.style.opacity = String(
          clamp(1 - (-ahead - 80) / 420, 0, 1) *
            clamp((SIGHT - ahead) / BLOCK, 0, 1)
        );
        el.style.setProperty('--haze', String(clamp(ahead / 4200, 0, 0.85)));
        // The mesh would shimmer at a distance, so it only shows up close
        el.style.setProperty('--mesh', String(clamp(1 - ahead / 450, 0, 1)));
        el.style.zIndex = String(Math.round(5000 - ahead / 2));
      };

      place(signRef.current, 0, 0, narrow ? -vh * 0.06 : -vh * 0.03, 0);

      SCREENS.forEach((_, i) => {
        const side = i % 2 ? 1 : -1;
        const el = screenRefs.current[i];
        place(
          el,
          (i + 1) * BLOCK,
          side * vw * (narrow ? 0.02 : 0.2),
          // Header above, ticker below: aim a touch over centre
          narrow ? -vh * 0.01 : -vh * 0.02,
          side * (narrow ? -4 : -14)
        );
        // The name has the street to itself until you set off
        if (el) {
          el.style.opacity = String(
            Number(el.style.opacity || 1) * clamp((camera - 120) / 420, 0, 1)
          );
        }
      });

      if (towerRef.current) {
        const p = camera / ((SCREENS.length + 1) * BLOCK);
        towerRef.current.style.opacity = String(clamp(0.35 + p * 2, 0, 1));
        towerRef.current.style.transform = `translateX(-50%) scale(${
          0.4 + p * p * 1.1
        })`;
      }

      if (ctx && canvas) {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.round(vw * ratio);
        const h = Math.round(vh * ratio);
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        drawCity(ctx, {
          width: vw,
          height: vh,
          camera,
          block: BLOCK,
          glow: glowAt(camera / BLOCK)
        });
      }
    };

    const tick = (now: number) => {
      const goal = target();
      if (camera === null) camera = goal;
      const elapsed = last ? Math.min(now - last, 50) : 16;
      last = now;
      camera += (goal - camera) * (1 - Math.exp(-elapsed / FOLLOW_MS));
      const settled = Math.abs(goal - camera) < 0.5;
      if (settled) camera = goal;
      paint(camera);
      if (settled) {
        frame = 0;
        last = 0;
      } else frame = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    wake();
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
    };
  }, [still]);

  const stops = SCREENS.length + 1;

  return (
    <div className={`ts ${still ? 'ts-still' : ''}`}>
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

      <header className="fixed top-0 inset-x-0 z-50 flex items-center justify-between px-4 sm:px-8 py-3">
        <Link
          to="/"
          className="bg-black px-3 py-2 text-sm font-semibold hover:bg-white hover:text-black"
        >
          Main site
        </Link>
        <a
          href="#contact"
          className="bg-[#FFD400] text-black px-3 py-2 text-sm font-semibold hover:bg-white"
        >
          Get in touch
        </a>
      </header>

      <main>
        <div
          ref={walkRef}
          style={
            still
              ? undefined
              : { height: `${stops * STOP_VH + 100}svh` }
          }
        >
          <div ref={stageRef} className="ts-stage">
            {!still && (
              <div aria-hidden="true" className="ts-city">
                <div ref={towerRef} className="ts-tower">
                  {['tedx', 'ary', 'bybit', 'summit'].map((id) => (
                    <img
                      key={id}
                      src={SCREENS.find((s) => s.id === id)?.image}
                      alt=""
                    />
                  ))}
                </div>
                <canvas
                  ref={canvasRef}
                  className="absolute inset-0 w-full h-full"
                />
              </div>
            )}

            <div ref={signRef} className="ts-prop ts-sign">
              <h1 className="ts-type">Adeen Atif</h1>
              <p>AI engineer and product lead, as seen in Times Square.</p>
            </div>

            {SCREENS.map((s, i) => (
              <article
                key={s.id}
                ref={(el) => {
                  screenRefs.current[i] = el;
                }}
                className={`ts-prop ts-screen ${s.image ? '' : 'ts-only-type'}`}
                style={
                  { '--c': s.color, '--ink': s.ink } as React.CSSProperties
                }
              >
                {s.image && (
                  <img
                    src={s.image}
                    alt={s.alt}
                    style={{ objectPosition: s.focus }}
                  />
                )}
                <div className="ts-copy">
                  <h2 className="ts-type">{s.big}</h2>
                  <p>{s.small}</p>
                  <p style={{ marginTop: 0, fontWeight: 400 }}>{s.place}</p>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className={`ts-ticker ${paused ? 'ts-paused' : ''}`}>
          <p className="sr-only">{TICKER.join('. ')}.</p>
          <div aria-hidden="true">
            {[0, 1, 2, 3].flatMap((n) =>
              TICKER.map((t) => <span key={`${n}${t}`}>{t}</span>)
            )}
          </div>
          {!still && (
            <button
              type="button"
              onClick={() => setPaused((v) => !v)}
              aria-label={paused ? 'Play ticker' : 'Pause ticker'}
              className="absolute right-0 inset-y-0 w-12 grid place-items-center bg-black text-white hover:bg-white hover:text-black"
            >
              {paused ? (
                <Play className="w-4 h-4" fill="currentColor" />
              ) : (
                <Pause className="w-4 h-4" fill="currentColor" />
              )}
            </button>
          )}
        </div>

        <section className="mx-auto max-w-6xl px-5 sm:px-8 py-20 md:py-28 grid md:grid-cols-2 gap-10 md:gap-16 items-center">
          <figure>
            {REAL_SCREEN.photo ? (
              <img
                src={REAL_SCREEN.photo}
                alt={REAL_SCREEN.alt}
                className="w-full border-[6px] border-[#181b27]"
              />
            ) : (
              <div className="aspect-[4/5] border-[6px] border-[#181b27] bg-[#FFD400] text-black grid place-items-center p-8 text-center font-semibold">
                Times Square photo goes here
              </div>
            )}
            {REAL_SCREEN.caption && (
              <figcaption className="mt-3 text-sm">
                {REAL_SCREEN.caption}
              </figcaption>
            )}
          </figure>

          <div>
            <h2 className="ts-type text-6xl sm:text-7xl lg:text-8xl">
              This one was real
            </h2>
            <p className="mt-6 text-lg max-w-md">
              The screens you just walked past are mine. This one was in Times
              Square, New York.
            </p>
            <div id="contact" className="mt-10 flex flex-wrap gap-3 scroll-mt-32">
              <a
                href="https://cal.com/adeen-atif-pcnb4e/15min"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#FFD400] text-black px-5 py-3 font-semibold hover:bg-white"
              >
                Book 15 minutes
              </a>
              <a
                href="mailto:adynatif@gmail.com"
                className="border-2 border-white px-5 py-3 font-semibold hover:bg-white hover:text-black"
              >
                Email me
              </a>
              <a
                href="https://www.linkedin.com/in/adeen-atif/"
                target="_blank"
                rel="noopener noreferrer"
                className="border-2 border-white px-5 py-3 font-semibold hover:bg-white hover:text-black"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default TimesSquare;
