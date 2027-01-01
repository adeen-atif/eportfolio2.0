import React, { useState, useEffect } from 'react';
import { ChevronDown, Pause, Play } from 'lucide-react';
import Window from '@/components/retro/Window';
import Typewriter from '@/components/retro/Typewriter';
import { useInView } from '@/hooks/use-in-view';
import { prefersReducedMotion } from '@/lib/motion';

const SLIDE_MS = 3500;

const ROLES = [
  'an AI Engineer',
  'an Ed Tech Founder',
  'a Badmintonist',
  'a Cyclist'
];

const HeroSection = () => {
  const [currentWindow, setCurrentWindow] = useState(0);
  // Stays underneath while the next portrait wipes in over it.
  const [previousWindow, setPreviousWindow] = useState(0);
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [held, setHeld] = useState(false);
  const { ref: portraitRef, inView } = useInView<HTMLDivElement>();

  const windowStates = [
    {
      filename: 'Adeen.png',
      image: '/images/hero/Adeen.webp'
    },
    {
      filename: 'AIEngineer.png',
      image: '/images/hero/AIEngineer.webp'
    },
    {
      filename: 'StartupFounder.png',
      image: '/images/hero/StartupFounder.webp'
    },
    {
      filename: 'GoogleDSCLead.png',
      image: '/images/hero/GoogleDSCLead.webp'
    },
    {
      filename: 'BadmintonCaptain.png',
      image: '/images/hero/BadmintonCaptain.webp'
    },
    {
      filename: 'MarathonRunner.png',
      image: '/images/hero/MarathonRunner.webp'
    },
    {
      filename: 'CatLover.png',
      image: '/images/hero/CatLover.webp'
    },
    {
      filename: 'Cyclist.png',
      image: '/images/hero/Cyclist.webp'
    }
  ];

  const current = windowStates[currentWindow];

  const nextWindow = (currentWindow + 1) % windowStates.length;
  const nextImage = windowStates[nextWindow].image;

  const show = (index: number) => {
    if (index === currentWindow) return;
    setPreviousWindow(currentWindow);
    setCurrentWindow(index);
  };

  // Advances only once the next portrait has loaded, and waits while the
  // window is hovered, focused or off screen.
  useEffect(() => {
    if (!playing || held || !inView) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const advance = () => {
      timer = setTimeout(() => {
        setPreviousWindow(currentWindow);
        setCurrentWindow(nextWindow);
      }, SLIDE_MS);
    };
    const img = new Image();
    img.onload = advance;
    img.onerror = advance;
    img.src = nextImage;
    return () => {
      img.onload = null;
      img.onerror = null;
      clearTimeout(timer);
    };
  }, [playing, held, inView, currentWindow, nextWindow, nextImage]);

  const scrollToNextSection = () =>
    document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });

  const scrollToContact = () =>
    document.getElementById('find-me')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <section
      id="home"
      className="bg-white border-b-2 border-black min-h-[calc(100svh-3.5rem)] flex flex-col"
    >
      <div className="flex-1 flex items-center w-full mx-auto max-w-6xl px-5 sm:px-8 py-12 md:py-16">
        <div className="w-full grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-10 lg:gap-14 items-center">
          {/* Copy */}
          <div>
            <h1 className="display text-5xl sm:text-6xl lg:text-7xl">
              Hello.
              <br />
              I&apos;m Adeen.
            </h1>

            <p className="mt-6 text-base sm:text-lg max-w-md">
              <span className="sr-only">
                I&apos;m {ROLES.slice(0, -1).join(', ')} and{' '}
                {ROLES[ROLES.length - 1]}{' '}
              </span>
              {/* On its own line so typing never reflows the copy below */}
              <span aria-hidden="true" className="block whitespace-nowrap">
                I&apos;m{' '}
                <span className="font-bold underline decoration-2 underline-offset-4">
                  <Typewriter phrases={ROLES} />
                </span>
              </span>
              building AI systems that hold up outside the demo.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={scrollToNextSection}
                className="btn-retro"
              >
                Tap into my world
              </button>

              <button
                type="button"
                onClick={scrollToContact}
                className="btn-retro"
              >
                Get in touch
              </button>
            </div>
          </div>

          {/* Portrait window: click cycles the facets, the title bar names it */}
          <div
            ref={portraitRef}
            onMouseEnter={() => setHeld(true)}
            onMouseLeave={() => setHeld(false)}
            onFocus={(e) => {
              if (e.target.matches(':focus-visible')) setHeld(true);
            }}
            onBlur={() => setHeld(false)}
            className="justify-self-center lg:justify-self-end w-full max-w-md"
          >
            <Window filename={current.filename} padded={false} shadow="lg">
              <button
                type="button"
                onClick={() => show(nextWindow)}
                aria-label={`${current.filename}. Click to show the next one.`}
                className="relative block w-full"
              >
                <img
                  src={windowStates[previousWindow].image}
                  alt=""
                  className="mono-img absolute inset-0 w-full h-full object-cover"
                />
                <img
                  key={current.image}
                  src={current.image}
                  alt={current.filename}
                  className={`mono-img relative w-full h-64 sm:h-80 object-cover ${
                    currentWindow === previousWindow ? '' : 'wipe-in'
                  }`}
                />
              </button>

              <div className="flex items-center justify-between gap-3 border-t-2 border-black px-3 py-2">
                <span className="chrome shrink-0">
                  {currentWindow + 1}/{windowStates.length}
                </span>

                <span className="flex gap-1 justify-center flex-1">
                  {windowStates.map((w, i) => (
                    <button
                      key={w.filename}
                      type="button"
                      aria-label={w.filename}
                      onClick={() => show(i)}
                      className={`w-4 h-2 border-2 border-black ${
                        i === currentWindow ? 'bg-black' : 'bg-white'
                      }`}
                    />
                  ))}
                </span>

                <button
                  type="button"
                  onClick={() => setPlaying((v) => !v)}
                  aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
                  className="w-6 h-6 shrink-0 grid place-items-center border-2 border-black bg-white hover:bg-black hover:text-white"
                >
                  {playing ? (
                    <Pause className="w-3 h-3" fill="currentColor" />
                  ) : (
                    <Play className="w-3 h-3" fill="currentColor" />
                  )}
                </button>
              </div>
            </Window>
          </div>
        </div>

      </div>

      <div className="pb-8 sm:pb-10 flex justify-center">
        <button
          type="button"
          onClick={scrollToNextSection}
          aria-label="Scroll to the next section"
          className="w-10 h-10 border-2 border-black bg-white hard grid place-items-center hover:bg-black hover:text-white transition-colors"
        >
          <ChevronDown className="w-5 h-5" strokeWidth={2.5} />
        </button>
      </div>
    </section>
  );
};

export default HeroSection;
