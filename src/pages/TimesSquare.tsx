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
import '@/components/timessquare/times-square.css';

/** Distance between stops, in px along the avenue. */
const BLOCK = 1100;
/** Scroll spent per stop, as a share of the viewport. */
const STOP_VH = 75;
/** Props further behind the camera than this are gone. */
const BEHIND = -560;

const clamp = (n: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, n));

/** Lingers at each stop and moves quickly between them. */
const dwell = (s: number) => {
  const i = Math.floor(s);
  const t = clamp((s - i - 0.25) / 0.5, 0, 1);
  return i + t * t * (3 - 2 * t);
};

const TimesSquare = () => {
  const [still] = useState(prefersReducedMotion);
  const [paused, setPaused] = useState(false);
  const walkRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const signRef = useRef<HTMLDivElement | null>(null);
  const towerRef = useRef<HTMLDivElement | null>(null);
  const lanesRef = useRef<HTMLDivElement | null>(null);
  const screenRefs = useRef<Array<HTMLElement | null>>([]);
  const wallRefs = useRef<Array<HTMLDivElement | null>>([]);

  // One scroll loop places every prop. Nothing here re-renders.
  useEffect(() => {
    if (still) return;
    let frame = 0;

    const paint = () => {
      const walk = walkRef.current;
      const stage = stageRef.current;
      if (!walk || !stage) return;
      const vw = stage.clientWidth;
      const vh = stage.clientHeight;
      const narrow = vw < 768;
      const travelled = -walk.getBoundingClientRect().top;
      const at = clamp(
        travelled / ((window.innerHeight * STOP_VH) / 100),
        0,
        SCREENS.length + 1
      );
      const camera = dwell(at) * BLOCK;

      const place = (
        el: HTMLElement | null,
        depth: number,
        x: number,
        y: number,
        turn: number
      ) => {
        if (!el) return;
        const ahead = depth - camera;
        const shown = ahead > BEHIND && ahead < BLOCK * 5;
        el.style.visibility = shown ? 'visible' : 'hidden';
        if (!shown) return;
        el.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${-ahead}px) rotateY(${turn}deg)`;
        el.style.opacity = String(clamp(1 - (-ahead - 80) / 420, 0, 1));
        el.style.setProperty('--haze', String(clamp(ahead / 4200, 0, 0.85)));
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

      wallRefs.current.forEach((el, i) => {
        if (!el) return;
        const ahead = (Math.floor(i / 2) + 0.5) * BLOCK - camera;
        const shown = ahead > -BLOCK && ahead < BLOCK * 5;
        el.style.visibility = shown ? 'visible' : 'hidden';
        if (!shown) return;
        const side = i % 2 ? 1 : -1;
        const x = side * Math.max(vw * 0.62, 420);
        el.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${
          -vh * 0.45
        }px, ${-ahead}px) rotateY(90deg)`;
      });

      if (towerRef.current) {
        const p = camera / ((SCREENS.length + 1) * BLOCK);
        towerRef.current.style.opacity = String(clamp(0.35 + p * 2, 0, 1));
        towerRef.current.style.transform = `translateX(-50%) scale(${
          0.4 + p * p * 1.1
        })`;
      }

      if (lanesRef.current) {
        lanesRef.current.style.transform = `translateY(${
          vh * 0.5
        }px) rotateX(90deg)`;
        lanesRef.current.style.setProperty('--road', `${camera % 1100}px`);
      }

      const near = SCREENS[Math.round(camera / BLOCK) - 1];
      stage.style.setProperty('--glow', near ? near.color : '#ffd400');
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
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
              : { height: `calc(${stops * STOP_VH}vh + 100vh)` }
          }
        >
          <div ref={stageRef} className="ts-stage">
            {!still && (
              <div aria-hidden="true" className="ts-city">
                <div className="ts-road" />
                <div ref={lanesRef} className="ts-lanes" />
                <div ref={towerRef} className="ts-tower">
                  {['tedx', 'ary', 'bybit', 'summit'].map((id) => (
                    <img
                      key={id}
                      src={SCREENS.find((s) => s.id === id)?.image}
                      alt=""
                    />
                  ))}
                </div>
                {Array.from({ length: (stops + 3) * 2 }, (_, i) => (
                  <div
                    key={i}
                    ref={(el) => {
                      wallRefs.current[i] = el;
                    }}
                    className="ts-prop ts-wall"
                    style={{ width: BLOCK }}
                  />
                ))}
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
