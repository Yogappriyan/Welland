import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Pause, Play, ArrowUpRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const AUTO_INTERVAL_MS = 6000;

export const HeroSlider: React.FC = () => {
  const { slides } = useStore();
  const [index, setIndex] = useState(0);
  const [autoPlaying, setAutoPlaying] = useState(() =>
    typeof window !== 'undefined' ? !window.matchMedia('(prefers-reduced-motion: reduce)').matches : true
  );
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [progress, setProgress] = useState(0);

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const activeSlides = slides.filter((s) => s.published !== false);
  const current = activeSlides[index] ?? activeSlides[0];

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const isRunning = autoPlaying && !hovered && !focused && !tabHidden && activeSlides.length > 1;

  useEffect(() => {
    setProgress(0);
    if (!isRunning) return;
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(1, elapsed / AUTO_INTERVAL_MS);
      setProgress(pct);
      if (pct >= 1) {
        setIndex((i) => (i + 1) % activeSlides.length);
      } else {
        raf = requestAnimationFrame(step);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [index, isRunning, activeSlides.length]);

  const goManual = (nextIdx: number) => {
    const len = activeSlides.length;
    setIndex(((nextIdx % len) + len) % len);
    // Pause after manual navigation until user explicitly presses Play
    setAutoPlaying(false);
    setProgress(0);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      goManual(dx < 0 ? index + 1 : index - 1);
    }
  };

  if (!current) return null;

  return (
    <section
      aria-label="Featured showroom scenes"
      className="relative w-full h-[70svh] min-h-[500px] md:h-[85svh] md:min-h-[600px] max-h-[900px] bg-[#150B04] overflow-hidden select-none"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={() => setFocused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') goManual(index + 1);
        if (e.key === 'ArrowLeft') goManual(index - 1);
      }}
      tabIndex={0}
    >
      {/* Crossfading showroom frames */}
      {activeSlides.map((slide, i) => {
        const active = i === index;
        return (
          <div
            key={slide.id}
            aria-hidden={!active}
            className={`absolute inset-0 transition-opacity duration-[750ms] ease-arch ${
              active ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <img
              src={slide.imageUrl}
              alt={slide.caption}
              className={`w-full h-full object-cover object-center transition-transform duration-[6000ms] ease-out ${
                active ? 'scale-[1.04]' : 'scale-100'
              }`}
            />
          </div>
        );
      })}

      {/* Quiet golden-hour contrast vignette behind white text on left */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[2] bg-gradient-to-r from-[#150B04]/85 via-[#150B04]/38 to-transparent pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[2] bg-gradient-to-t from-[#150B04]/70 via-transparent to-[#150B04]/35 pointer-events-none"
      />

      {/* Content */}
      <div className="relative z-10 max-w-[1440px] mx-auto h-full px-4 sm:px-6 lg:px-10 flex flex-col justify-end pb-14 sm:pb-16 md:pb-20 pt-24">
        <div className="max-w-xl">
          <p className="font-showroom text-[12px] sm:text-[13px] tracking-[0.14em] uppercase text-[#E8B48A] mb-3 sm:mb-4">
            {current.eyebrow}
          </p>

          <h1
            className={`font-display font-extrabold text-white text-[42px] sm:text-[58px] lg:text-[76px] leading-[0.94] tracking-[-0.02em] text-balance transition-all duration-500 ${
              index === 0 ? 'hero-headline-skew' : ''
            }`}
          >
            {current.headline}
          </h1>

          <p className="font-showroom text-[15px] sm:text-[17px] text-white/85 leading-relaxed mt-4 sm:mt-5 max-w-md">
            {current.caption}
          </p>

          <div className="mt-7 sm:mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
            <Link
              to={current.ctaHref}
              className="inline-flex items-center justify-center h-12 px-7 rounded-full bg-[#E8B48A] text-[#150B04] text-[14px] font-semibold hover:bg-[#f0c5a0] transition-colors whitespace-nowrap"
            >
              {current.ctaLabel}
            </Link>
            <Link
              to={`/showroom?chapter=${index}`}
              className="inline-flex items-center gap-1.5 h-12 px-6 rounded-full border border-white/55 text-white text-[14px] font-medium bg-[#150B04]/30 hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              Walk through in 3D
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Bottom slide controls & thin progress bars */}
        <div className="mt-10 sm:mt-12 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <span className="font-display text-[12px] font-bold text-[#E8B48A] tabular-nums whitespace-nowrap">
              0{index + 1} / 0{activeSlides.length}
            </span>
            <div className="flex items-center gap-1.5 flex-1">
              {activeSlides.map((s, i) => {
                const isPast = i < index;
                const isCurr = i === index;
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Show slide ${i + 1}: ${s.headline}`}
                    onClick={() => goManual(i)}
                    className="relative flex-1 h-4 flex items-center group"
                  >
                    <span className="w-full h-[2px] bg-white/30 rounded-full overflow-hidden">
                      <span
                        className="block h-full bg-[#E8B48A] transition-all duration-100"
                        style={{
                          width: isPast ? '100%' : isCurr ? `${(isRunning ? progress : 1) * 100}%` : '0%',
                        }}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAutoPlaying((p) => !p)}
              aria-label={autoPlaying ? 'Pause slideshow' : 'Play slideshow'}
              className="w-10 h-10 rounded-full border border-white/35 bg-[#150B04]/35 text-white flex items-center justify-center hover:bg-white/15 transition-colors"
            >
              {autoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={() => goManual(index - 1)}
              aria-label="Previous slide"
              className="w-10 h-10 rounded-full border border-white/35 bg-[#150B04]/35 text-white flex items-center justify-center hover:bg-white/15 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => goManual(index + 1)}
              aria-label="Next slide"
              className="w-10 h-10 rounded-full border border-white/35 bg-[#150B04]/35 text-white flex items-center justify-center hover:bg-white/15 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
