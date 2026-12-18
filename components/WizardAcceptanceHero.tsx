'use client';

import { motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { useEffect, useMemo, useRef, useState } from 'react';

const starPositions = [
  { top: '8%', left: '10%', size: 2 },
  { top: '15%', left: '22%', size: 3 },
  { top: '20%', left: '64%', size: 2 },
  { top: '12%', left: '74%', size: 1.5 },
  { top: '28%', left: '16%', size: 2.5 },
  { top: '34%', left: '44%', size: 2 },
  { top: '26%', left: '88%', size: 2.5 },
  { top: '40%', left: '6%', size: 2 },
  { top: '47%', left: '88%', size: 3 },
  { top: '58%', left: '78%', size: 1.5 },
  { top: '62%', left: '18%', size: 2.5 },
  { top: '72%', left: '52%', size: 2 },
  { top: '76%', left: '10%', size: 2.5 },
  { top: '80%', left: '84%', size: 1.8 },
];

const floatingParticles = [
  { size: 8, top: '18%', left: '14%' },
  { size: 10, top: '34%', left: '81%' },
  { size: 7, top: '48%', left: '24%' },
  { size: 12, top: '68%', left: '72%' },
  { size: 9, top: '77%', left: '46%' },
  { size: 11, top: '88%', left: '11%' },
];

const candlePositions = [
  { left: '8%', bottom: '14%', delay: 0 },
  { left: '22%', bottom: '18%', delay: 0.3 },
  { left: '79%', bottom: '17%', delay: 0.9 },
  { left: '90%', bottom: '14%', delay: 0.1 },
];

export default function WizardAcceptanceHero() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const letterRef = useRef<HTMLDivElement | null>(null);
  const waxSealRef = useRef<HTMLButtonElement | null>(null);
  const burstRef = useRef<HTMLDivElement | null>(null);
  const owlRef = useRef<HTMLDivElement | null>(null);
  const cursorGlowRef = useRef<HTMLDivElement | null>(null);
  const [opened, setOpened] = useState(false);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [trail, setTrail] = useState<Array<{ id: number; x: number; y: number }>>([]);

  const stars = useMemo(() => starPositions, []);
  const particles = useMemo(() => floatingParticles, []);
  const candles = useMemo(() => candlePositions, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        return;
      }

      const tl = gsap.timeline({ repeat: -1, defaults: { ease: 'sine.inOut' } });
      tl.to('.cloud-layer', { x: -120, duration: 20, stagger: 0.7, repeat: -1, yoyo: true }, 0);
      tl.to('.fog-layer', { x: 90, opacity: 0.45, duration: 15, repeat: -1, yoyo: true }, 0);
      tl.to('.coin-particle', { y: -12, opacity: 0.2, duration: 2.6, repeat: -1, yoyo: true, stagger: 0.25 }, 0);

      gsap.fromTo(
        owlRef.current,
        { x: '-25vw', y: -6, rotate: -3 },
        {
          x: '120vw',
          y: 10,
          rotate: 2,
          duration: 18,
          repeat: -1,
          ease: 'none',
          repeatDelay: 5,
        },
      );

      gsap.to('.star', {
        opacity: 0.24,
        scale: 1.45,
        duration: 1.8,
        repeat: -1,
        yoyo: true,
        stagger: 0.25,
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  useEffect(() => {
    const move = (event: MouseEvent) => {
      const { clientX, clientY } = event;
      const id = Date.now() + Math.random();
      setCursor({ x: clientX, y: clientY });
      setTrail((previous) => [...previous.slice(-7), { id, x: clientX, y: clientY }]);
    };

    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, []);

  useEffect(() => {
    if (!trail.length) return;
    const timeout = window.setTimeout(() => setTrail((previous) => previous.slice(1)), 70);
    return () => window.clearTimeout(timeout);
  }, [trail]);

  const handleSealClick = () => {
    if (opened) return;
    setOpened(true);

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.to(waxSealRef.current, {
      scale: 0.9,
      rotate: -3,
      duration: 0.18,
    })
      .to(waxSealRef.current, {
        scale: 1.04,
        rotate: 1,
        duration: 0.28,
      })
      .to(letterRef.current, {
        rotateX: 0,
        y: -6,
        scale: 1,
        duration: 0.9,
      })
      .fromTo(
        burstRef.current,
        { scale: 0.3, opacity: 0 },
        { scale: 1.35, opacity: 1, duration: 0.55 },
        '-=0.2',
      )
      .to(burstRef.current, { scale: 1.9, opacity: 0, duration: 0.8 }, '>-0.1')
      .to(sectionRef.current, { scale: 1.05, duration: 1.4 }, '-=0.5');

    gsap.fromTo(
      '.golden-spark',
      { opacity: 0, scale: 0.3 },
      {
        opacity: 1,
        scale: 1,
        duration: 0.55,
        stagger: 0.12,
        repeat: 1,
        yoyo: true,
      },
    );
  };

  return (
    <section
      id="acceptance-letter"
      ref={sectionRef}
      className="relative isolate min-h-screen overflow-hidden bg-[#07080f] text-[#f7ead2]"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(208,167,69,0.24),transparent_28%),radial-gradient(circle_at_bottom,rgba(64,84,150,0.20),transparent_34%),linear-gradient(180deg,#05060b_0%,#0a0d16_100%)]" />

      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[9%] top-[8%] h-28 w-28 rounded-full bg-[#f8f4ea]/90 shadow-[0_0_60px_rgba(248,244,234,0.6)] blur-[1px]" />
        <div className="absolute left-[10%] top-[8%] h-24 w-24 rounded-full bg-[#f6f0d8]/10 blur-2xl" />
        <div className="cloud-layer absolute left-[-12%] top-[14%] h-16 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="cloud-layer absolute left-[26%] top-[18%] h-20 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="cloud-layer absolute left-[60%] top-[12%] h-14 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="fog-layer absolute bottom-[22%] left-[-10%] h-20 w-[42rem] rounded-full bg-amber-100/5 blur-3xl" />
        <div className="fog-layer absolute bottom-[12%] right-[-8%] h-20 w-[40rem] rounded-full bg-sky-100/5 blur-3xl" />

        {stars.map((star, index) => (
          <span
            key={`${star.left}-${star.top}-${index}`}
            className="star absolute block rounded-full bg-[#f8f4ea]"
            style={{
              top: star.top,
              left: star.left,
              width: `${star.size}px`,
              height: `${star.size}px`,
              boxShadow: '0 0 14px rgba(248,244,234,0.95)',
            }}
          />
        ))}

        {particles.map((particle, index) => (
          <motion.span
            key={`${particle.top}-${particle.left}-${index}`}
            className="coin-particle absolute rounded-full bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-500"
            style={{
              top: particle.top,
              left: particle.left,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              boxShadow: '0 0 12px rgba(245, 196, 80, 0.65)',
            }}
            animate={{ opacity: [0.2, 1, 0.2], y: [0, -10, 0] }}
            transition={{ duration: 3.8 + index * 0.4, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}

        <div
          ref={owlRef}
          className="absolute top-[24%] left-0 flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-3 py-1 text-xs tracking-[0.28em] text-amber-100/80 backdrop-blur-md"
        >
          <span className="text-lg">🦉</span>
          <span>Hedwig</span>
        </div>

        {candles.map((candle, index) => (
          <div
            key={`${candle.left}-${candle.bottom}-${index}`}
            className="absolute"
            style={{ left: candle.left, bottom: candle.bottom }}
          >
            <div className="relative h-14 w-8 rounded-t-full rounded-b-sm bg-[linear-gradient(180deg,#f4d8a4,#8f5f18)] shadow-[0_0_12px_rgba(212,175,55,0.5)]">
              <motion.div
                className="absolute -top-5 left-1/2 h-6 w-4 -translate-x-1/2 rounded-full bg-gradient-to-b from-amber-100 via-yellow-300 to-amber-500"
                animate={{ scaleY: [1, 1.2, 1], opacity: [0.82, 1, 0.7] }}
                transition={{ duration: 1.4 + candle.delay, repeat: Infinity, ease: 'easeInOut' }}
              />
              <div className="absolute -top-3 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#f9e7a0] blur-[1px]" />
            </div>
          </div>
        ))}
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl items-center justify-center px-4 py-14 sm:px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="relative w-full max-w-[760px]"
        >
          <div
            ref={letterRef}
            className="relative overflow-hidden rounded-[28px] border border-amber-100/25 bg-[linear-gradient(180deg,rgba(218,196,155,0.98),rgba(198,167,117,0.98))] px-5 py-8 text-[#2d1e0d] shadow-[0_35px_110px_rgba(0,0,0,0.75)] sm:px-10 sm:py-10"
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.45),transparent_25%),radial-gradient(circle_at_bottom_right,rgba(79,44,11,0.24),transparent_20%),repeating-linear-gradient(90deg,transparent_0,transparent_6px,rgba(120,84,28,0.06)_6px,rgba(120,84,28,0.06)_7px)] opacity-80" />
            <div className="pointer-events-none absolute inset-[10px] rounded-[22px] border border-[#6f4b1c]/25" />
            <div className="pointer-events-none absolute -left-2 top-0 h-full w-5 bg-[linear-gradient(180deg,rgba(89,58,20,0.25),rgba(171,128,73,0.6),rgba(89,58,20,0.25))] blur-[1px]" />
            <div className="pointer-events-none absolute -right-2 top-0 h-full w-5 bg-[linear-gradient(180deg,rgba(89,58,20,0.25),rgba(171,128,73,0.6),rgba(89,58,20,0.25))] blur-[1px]" />

            <div className="relative z-10 text-center">
              <p className="font-[Cinzel] text-[0.7rem] uppercase tracking-[0.55em] text-[#5c3a16] sm:text-xs">
                Hogwarts School of Witchcraft and Wizardry
              </p>
              <h1 className="mt-3 font-[Cinzel] text-3xl font-semibold tracking-[0.1em] text-[#4c2a12] sm:text-4xl md:text-5xl">
                Acceptance Letter
              </h1>

              <div className="mx-auto mt-6 max-w-[34rem] rounded-[18px] border border-[#7b5124]/30 bg-[#ead9b2]/55 px-4 py-5 text-left shadow-inner shadow-[#7a4f1c]/10 backdrop-blur-sm sm:px-6">
                <p className="font-[Crimson Text] text-base italic text-[#4a2f16] sm:text-lg">
                  Dear Apprentice,
                </p>
                <p className="mt-3 font-[Crimson Text] text-[1rem] leading-7 text-[#4a2f16] sm:text-[1.08rem]">
                  The Sorting Hat has already sensed your brilliance, your courage, and a spark of untamed magic.
                  By the authority of the castle and the ancient enchantments of the night sky, you are formally welcomed
                  into the hallowed halls of Hogwarts.
                </p>
                <p className="mt-3 font-[Crimson Text] text-[1rem] leading-7 text-[#4a2f16] sm:text-[1.08rem]">
                  Pack your wand, your daring heart, and your most curious mind. The train awaits beyond the moonlit
                  platform, where your legend begins.
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <span className="rounded-full border border-[#7f531f]/35 bg-[#6b4218]/10 px-4 py-1 text-[0.68rem] uppercase tracking-[0.3em] text-[#6e4313]">
                  Cast with wonder
                </span>
                <span className="rounded-full border border-[#7f531f]/35 bg-[#6b4218]/10 px-4 py-1 text-[0.68rem] uppercase tracking-[0.3em] text-[#6e4313]">
                  Enter the Forbidden Forest
                </span>
                <span className="rounded-full border border-[#7f531f]/35 bg-[#6b4218]/10 px-4 py-1 text-[0.68rem] uppercase tracking-[0.3em] text-[#6e4313]">
                  Join the House of Legends
                </span>
              </div>
            </div>

            <div className="pointer-events-none absolute inset-x-0 bottom-[-2px] h-10 bg-[linear-gradient(180deg,transparent,rgba(45,23,7,0.17))]" />

            <div ref={burstRef} className="pointer-events-none absolute left-1/2 top-[63%] h-40 w-40 -translate-x-1/2 -translate-y-1/2 opacity-0">
              <div className="absolute inset-0 rounded-full border border-amber-200/60" />
              <div className="golden-spark absolute left-1/2 top-0 h-16 w-1 -translate-x-1/2 rounded-full bg-gradient-to-b from-amber-100 to-yellow-500" />
              <div className="golden-spark absolute bottom-0 left-1/2 h-16 w-1 -translate-x-1/2 rounded-full bg-gradient-to-b from-amber-100 to-yellow-500" />
              <div className="golden-spark absolute left-0 top-1/2 h-1 w-16 -translate-y-1/2 rounded-full bg-gradient-to-r from-amber-100 to-yellow-500" />
              <div className="golden-spark absolute right-0 top-1/2 h-1 w-16 -translate-y-1/2 rounded-full bg-gradient-to-r from-amber-100 to-yellow-500" />
              <div className="golden-spark absolute left-[35%] top-[10%] h-10 w-1 rotate-[35deg] rounded-full bg-gradient-to-b from-amber-100 to-yellow-500" />
              <div className="golden-spark absolute right-[35%] top-[10%] h-10 w-1 -rotate-[35deg] rounded-full bg-gradient-to-b from-amber-100 to-yellow-500" />
            </div>

            <button
              ref={waxSealRef}
              aria-label="Open the acceptance letter"
              onClick={handleSealClick}
              className="group absolute bottom-[-2.25rem] left-1/2 flex h-20 w-20 -translate-x-1/2 items-center justify-center rounded-full border border-[#6b200f]/60 bg-[radial-gradient(circle_at_30%_30%,#b03922_0%,#7c1e14_55%,#4f100b_100%)] text-[0.9rem] font-semibold tracking-[0.25em] text-[#f6d48a] shadow-[0_0_35px_rgba(192,57,43,0.68)] transition-all duration-300 hover:shadow-[0_0_50px_rgba(212,175,55,0.75)]"
            >
              <span className="absolute inset-1 rounded-full border border-[#f0d09c]/40" />
              <span className="relative z-10">Seal</span>
            </button>
          </div>
        </motion.div>
      </div>

      <div
        ref={cursorGlowRef}
        className="pointer-events-none fixed left-0 top-0 z-50 hidden h-6 w-6 rounded-full border border-amber-200/80 bg-amber-100/20 blur-[1px] md:block"
        style={{ transform: `translate(${cursor.x - 12}px, ${cursor.y - 12}px)` }}
      />

      {trail.map((spark) => (
        <span
          key={spark.id}
          className="pointer-events-none fixed z-40 hidden h-2.5 w-2.5 rounded-full bg-amber-200/90 blur-[0.5px] md:block"
          style={{ left: spark.x - 6, top: spark.y - 6 }}
        />
      ))}

      {opened ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="absolute inset-x-0 bottom-10 z-20 mx-auto w-fit rounded-full border border-amber-100/20 bg-black/25 px-4 py-2 text-[0.65rem] uppercase tracking-[0.36em] text-amber-100/85 backdrop-blur-md"
        >
          The train departs at moonrise
        </motion.div>
      ) : null}
    </section>
  );
}
