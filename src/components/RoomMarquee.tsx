import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const SPEED_PX_PER_FRAME = 0.8; // ~48px/second at 60fps
const DECAY = 0.95;

/**
 * Shop the Room infinite horizontal gallery featuring the exact concave white SVG masks,
 * rAF translate3d motion, pointer-capture drag, and velocity-based inertia.
 */
export const RoomMarquee: React.FC = () => {
  const { rooms } = useStore();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const groupRef = useRef<HTMLDivElement | null>(null);

  const offsetRef = useRef(0);
  const velocityRef = useRef(0);
  const halfWidthRef = useRef(0);
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const startXRef = useRef(0);
  const startOffsetRef = useRef(0);
  const lastXRef = useRef(0);
  const lastTimeRef = useRef(0);

  const [paused, setPaused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const prefersReduced =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const measure = () => {
    if (groupRef.current) {
      halfWidthRef.current = groupRef.current.getBoundingClientRect().width;
    }
  };

  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    if (prefersReduced) {
      return () => window.removeEventListener('resize', measure);
    }

    let raf = 0;
    const tick = () => {
      const half = halfWidthRef.current;
      if (!draggingRef.current && half > 0) {
        if (Math.abs(velocityRef.current) > 0.1) {
          offsetRef.current += velocityRef.current;
          velocityRef.current *= DECAY;
        } else {
          velocityRef.current = 0;
          if (!pausedRef.current) {
            offsetRef.current -= SPEED_PX_PER_FRAME;
          }
        }
      }

      if (half > 0) {
        if (offsetRef.current <= -half) offsetRef.current += half;
        if (offsetRef.current > 0) offsetRef.current -= half;
      }

      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
    };
  }, [prefersReduced]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    movedRef.current = false;
    velocityRef.current = 0;
    startXRef.current = e.clientX;
    startOffsetRef.current = offsetRef.current;
    lastXRef.current = e.clientX;
    lastTimeRef.current = performance.now();
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const now = performance.now();
    const dx = e.clientX - lastXRef.current;
    const dt = Math.max(8, now - lastTimeRef.current);
    velocityRef.current = (dx / dt) * 16;
    lastXRef.current = e.clientX;
    lastTimeRef.current = now;

    const totalDx = e.clientX - startXRef.current;
    if (Math.abs(totalDx) > 8) movedRef.current = true;
    offsetRef.current = startOffsetRef.current + totalDx;
  };

  const endDrag = () => {
    draggingRef.current = false;
    setDragging(false);
  };

  const handleCardClick = (e: React.MouseEvent) => {
    if (movedRef.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  return (
    <section aria-labelledby="shop-room-heading" className="bg-white pt-16 sm:pt-20 pb-8">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 text-center mb-2">
        <h2
          id="shop-room-heading"
          className="font-display font-extrabold text-[28px] sm:text-[38px] tracking-[-0.02em] text-[#1A1A1A]"
        >
          Find your room.
        </h2>
        <p className="text-[15px] text-[#5C5550] mt-2 max-w-md mx-auto">
          Drag or select any space to explore numbered furniture pieces and build your room set.
        </p>
      </div>

      {/* Curved Architectural Mask Gallery */}
      <div className="relative py-4 overflow-hidden">
        {/* Top Concave White Mask */}
        <div className="pointer-events-none absolute top-0 left-0 right-0 h-[80px] sm:h-[100px] z-10">
          <svg viewBox="0 0 1440 100" preserveAspectRatio="none" className="w-full h-full" aria-hidden="true">
            <path d="M0 0H1440V50C1440 50 1200 100 720 100C240 100 0 50 0 50V0Z" fill="#ffffff" />
          </svg>
        </div>

        {/* Bottom Concave White Mask */}
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-[80px] sm:h-[100px] z-10">
          <svg viewBox="0 0 1440 100" preserveAspectRatio="none" className="w-full h-full" aria-hidden="true">
            <path d="M0 100H1440V50C1440 50 1200 0 720 0C240 0 0 50 0 50V100Z" fill="#ffffff" />
          </svg>
        </div>

        {prefersReduced ? (
          <div className="flex gap-4 overflow-x-auto px-4 sm:px-6 lg:px-10 py-4 no-scrollbar snap-x snap-mandatory">
            {rooms.map((room) => (
              <Link
                key={room.id}
                to={`/room/${room.slug}`}
                className="relative w-60 h-80 sm:w-80 sm:h-[32rem] flex-shrink-0 rounded-2xl overflow-hidden snap-start group"
              >
                <img src={room.imageUrl} alt={room.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#150B04]/70 via-transparent to-transparent" />
                <span className="absolute bottom-20 left-5 right-5 text-white font-display font-bold text-lg">
                  {room.name}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div
            ref={trackRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            style={{ willChange: 'transform' }}
            className={`flex w-max py-4 select-none touch-pan-y ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          >
            {/* Primary accessible group */}
            <div ref={groupRef} className="flex gap-3 sm:gap-4 pr-3 sm:pr-4">
              {rooms.map((room) => (
                <Link
                  key={room.id}
                  to={`/room/${room.slug}`}
                  onClick={handleCardClick}
                  draggable={false}
                  className="relative w-60 h-80 sm:w-80 sm:h-[32rem] flex-shrink-0 rounded-2xl overflow-hidden group focus-visible:outline-2 focus-visible:outline-[#C06B35]"
                >
                  <img
                    src={room.imageUrl}
                    alt={`${room.name} — ${room.headline}`}
                    loading="lazy"
                    draggable={false}
                    onLoad={measure}
                    className="w-full h-full object-cover pointer-events-none transition-transform duration-700 ease-arch group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#150B04]/72 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-20 sm:bottom-24 left-5 right-5 text-white pointer-events-none">
                    <p className="font-display font-bold text-[18px] sm:text-[20px] leading-tight">{room.name}</p>
                    <p className="text-[12px] sm:text-[13px] text-white/80 mt-1">{room.hotspots.length} shoppable pieces</p>
                  </div>
                </Link>
              ))}
            </div>

            {/* Duplicate clone group hidden from screen readers and keyboard tabbing */}
            <div aria-hidden="true" className="flex gap-3 sm:gap-4 pr-3 sm:pr-4">
              {rooms.map((room) => (
                <Link
                  key={`clone-${room.id}`}
                  to={`/room/${room.slug}`}
                  onClick={handleCardClick}
                  tabIndex={-1}
                  draggable={false}
                  className="relative w-60 h-80 sm:w-80 sm:h-[32rem] flex-shrink-0 rounded-2xl overflow-hidden"
                >
                  <img
                    src={room.imageUrl}
                    alt=""
                    loading="lazy"
                    draggable={false}
                    className="w-full h-full object-cover pointer-events-none"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#150B04]/72 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-20 sm:bottom-24 left-5 right-5 text-white pointer-events-none">
                    <p className="font-display font-bold text-[18px] sm:text-[20px] leading-tight">{room.name}</p>
                    <p className="text-[12px] sm:text-[13px] text-white/80 mt-1">{room.hotspots.length} shoppable pieces</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Controls below gallery */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-center gap-6 mt-1">
        {!prefersReduced && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex items-center gap-2 text-[13px] font-medium text-[#5C5550] hover:text-[#1A1A1A] transition-colors"
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            {paused ? 'Resume motion' : 'Pause motion'}
          </button>
        )}
        <Link
          to="/room/living"
          className="text-[13px] font-semibold text-[#1A1A1A] underline underline-offset-4 decoration-neutral-400 hover:decoration-neutral-900 transition-colors"
        >
          Explore all rooms
        </Link>
      </div>
    </section>
  );
};
